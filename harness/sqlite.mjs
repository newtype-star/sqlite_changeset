// SQLite is both the producer and the replay engine. No wire-format parser here.
import assert from 'node:assert/strict'
import { DatabaseSync, constants } from 'node:sqlite'

export function database(setup, run) {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(setup)
    return run(db)
  } finally {
    db.close()
  }
}

export function transaction(db, sql) {
  const session = db.createSession()
  try {
    db.exec(`BEGIN; ${sql}; COMMIT;`)
    return { t: session.changeset(), p: session.patchset() }
  } finally {
    session.close()
  }
}

export const capture = (setup, sql) => database(setup, db => transaction(db, sql))
export const quote = name => '"' + name.replaceAll('"', '""') + '"'

// Reading TEXT through the JS UTF-8 decoder loses malformed bytes. Return its
// hex as a JS string. BLOB, INTEGER, REAL and NULL have distinct JS types
// (Uint8Array, bigint, number and null). Strict comparison also checks -0.
export function snapshot(db) {
  const tables = db.prepare(`
    SELECT name FROM sqlite_schema WHERE type='table' AND name NOT GLOB 'sqlite_*'
    ORDER BY name`).all()
  const schema = db.prepare('SELECT name, pk FROM pragma_table_xinfo(?) ORDER BY cid')
  return tables.map(({ name }) => {
    const columns = schema.all(name)
    const keys = columns.filter(c => c.pk).sort((a, b) => a.pk - b.pk)
    assert(keys.length > 0)
    const fields = columns.map(c => {
      const x = quote(c.name)
      return `CASE WHEN typeof(${x})='text' THEN hex(${x}) ELSE ${x} END`
    })
    const order = keys.map(c => quote(c.name))
    const select = db.prepare(`SELECT ${fields} FROM ${quote(name)} ORDER BY ${order}`)
    select.setReturnArrays(true)
    select.setReadBigInts(true)
    return { name, columns, rows: select.all() }
  })
}

export const state = sql => database(sql, snapshot)

export function apply(db, bytes) {
  const reasons = []
  const ok = db.applyChangeset(bytes, {
    onConflict(reason) {
      reasons.push(reason)
      return constants.SQLITE_CHANGESET_ABORT
    }
  })
  assert.deepEqual(reasons, [], 'unexpected SQLite conflict')
  assert.equal(ok, true)
}

export function replay(setup, bytes, expected, rollback) {
  database(setup, db => {
    apply(db, bytes)
    assert.deepEqual(snapshot(db), expected, 'SQLite state after apply')
    if (rollback) {
      apply(db, rollback.inverse)
      assert.deepEqual(snapshot(db), rollback.before, 'SQLite state after inverse')
    }
  })
}

// Reverse SQL is a second SQLite recording, not sqlite3changeset_invert().
// Each row is visited once in the same key order in both directions. Triggers
// run only on the source. Replaying both direct and recorded indirect changes
// while also firing the trigger would duplicate its effects.
export function record({ setup, forward, reverse, triggers = '' }) {
  return database(setup, db => {
    const before = snapshot(db)
    if (triggers) db.exec(triggers)
    const pair = transaction(db, forward)
    const after = snapshot(db)
    const inverse = transaction(db, reverse).t
    assert.deepEqual(snapshot(db), before, 'reverse SQL must restore the source')
    return { setup, before, after, inverse, ...pair }
  })
}

export function sameBytes(actual, expected, name) {
  assert(actual instanceof Uint8Array, `${name} is not a Uint8Array`)
  assert.equal(actual.length, expected.length, name + ' length')
  if (Buffer.compare(actual, expected) === 0) return
  const i = expected.findIndex((b, i) => actual[i] !== b)
  assert.equal(actual[i], expected[i], `${name} at byte ${i}`)
}

// Independent PRNG state per case keeps replay stable when a different
// stratum changes the number of draws. Draws use Mulberry32.
export function random(seed, index) {
  let s = (Number(seed) ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0
  return n => {
    s = (s + 0x6d2b79f5) | 0
    let x = Math.imul(s ^ s >>> 15, 1 | s)
    x = (x + Math.imul(x ^ x >>> 7, 61 | x)) ^ x
    return Math.floor(((x ^ x >>> 14) >>> 0) / 0x100000000 * n)
  }
}

export function scenario(command, seed, count, index, run) {
  try {
    return run()
  } catch (cause) {
    const replay = `node harness/oracle.mjs ${command} --seed ${seed} --cases ${count}`
    throw new Error(`${command} seed=${seed} scenario=${index}, replay with ${replay}\n${cause.message}`, { cause })
  }
}

export const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
export const pick = (rng, values) => values[rng(values.length)]
export const hex = (rng, n) => Buffer.from(list(n, () => rng(256))).toString('hex')

const special = [
  'NULL', "''", "x''", '-0.0', '5.0e-324', '-1.7976931348623157e308',
  '1e999', '-1e999', '-9223372036854775808', '9223372036854775807',
  '9007199254740993', '-9007199254740993', "CAST(x'80fffe00c0af' AS TEXT)"
]

// SQL literals, not JS values bound as doubles. Untyped columns retain the
// storage class chosen by SQLite's parser, even for integral REAL values.
export function value(rng) {
  const length = () => pick(rng, [1, 2, 3, 7, 8, 13, 32, 126, 127, 128, 129, 256])
  switch (rng(10)) {
    case 0: return `x'${hex(rng, length())}'`
    case 1: return `CAST(x'80ff00${hex(rng, length())}' AS TEXT)`
    case 2: return `'表🦊${hex(rng, rng(32))}'`
    case 3: return BigInt.asIntN(64, BigInt('0x' + hex(rng, 8))).toString()
    case 4: return `${rng(2000001) - 1000000}.${rng(1000000)}e${rng(400) - 200}`
    default: return pick(rng, special)
  }
}

export function changed(rng, old) {
  const v = value(rng)
  return v === old ? (old === 'NULL' ? '1' : 'NULL') : v
}
