// Linux: node harness/native_ref.mjs /path/to/sqlite-amalgamation-3530400
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { constants } from 'node:sqlite'
import { withReference } from './native_stream.mjs'
import { applyOracle } from './apply_oracle.mjs'
import { capture, database, replay, sameBytes, snapshot, state, transaction } from './sqlite.mjs'

function compile(dir, work) {
  // sqlite3.c: https://www.sqlite.org/releaselog/3_53_4.html
  // sqlite3.h: measured in the same pinned 2026/sqlite-amalgamation-3530400.zip.
  for (const [file, digest] of [
    ['sqlite3.c', '67f423e9ebbbdc473cbc4772c872ee6b89f31fde4ed0279a5c25d5f65c043a16'],
    ['sqlite3.h', '89d0de498b1012938bb78dc18b68fea52e26f7f7b6db6347d126a2e58b86a05c']
  ]) {
    const hash = createHash('sha3-256').update(readFileSync(join(dir, file))).digest('hex')
    assert.equal(hash, digest, file)
  }
  const exe = join(work, 'sqlite_ref')
  const flags = [
    '-std=gnu11', '-O1', '-DSQLITE_ENABLE_SESSION', '-DSQLITE_ENABLE_PREUPDATE_HOOK',
    '-I', dir
  ]
  // A forced short read checks the adapter's error path without passing
  // malformed data to SQLite. Unused reference entry points are discarded.
  const probe = join(work, 'short_read')
  execFileSync('gcc', [...flags, '-ffunction-sections', '-Wl,--gc-sections',
    join(import.meta.dirname, 'short_read_test.c'), '-o', probe], { stdio: 'inherit' })
  execFileSync(probe, { stdio: 'inherit' })
  execFileSync('gcc', [
    ...flags, join(import.meta.dirname, 'sqlite_ref.c'), join(dir, 'sqlite3.c'),
    '-pthread', '-ldl', '-lm', '-o', exe
  ], { stdio: 'inherit' })
  return exe
}

const schema = 'CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT, w BLOB, x REAL, y INTEGER);'
const insert = "INSERT INTO t VALUES(1,'A',x'007f',2.5,-2);"
const seed = schema + insert
const edit = "UPDATE t SET v='B'"
const del = 'DELETE FROM t'
const trigger = `CREATE TEMP VIEW edits AS SELECT id,v FROM t;
  CREATE TEMP TRIGGER touch INSTEAD OF INSERT ON edits
  BEGIN UPDATE t SET v=new.v WHERE id=new.id; END;`
const indirect = "INSERT INTO edits VALUES(1,'C')"

// Each step opens a fresh SQLite session over the previous step's actual state.
function* cases() {
  yield ['insert/update', schema, insert, edit]
  yield ['insert/delete', schema, insert, del]
  yield ['update/delete', seed, edit, del]
  yield ['update/restore', seed, edit, "UPDATE t SET v='A'"]
  yield ['delete/insert same', seed, del, insert]
  yield ['delete/insert changed', seed, del, "INSERT INTO t VALUES(1,'B',x'007f',2.5,NULL)"]
  yield ['delete/restore/reedit', seed, edit, del, insert, edit]
  yield ['indirect/indirect', seed + trigger, indirect, "INSERT INTO edits VALUES(1,'D')"]
  yield ['direct/indirect', seed + trigger, edit, indirect]
  yield ['indirect/direct', seed + trigger, indirect, edit]
  yield ['multirow', seed + "INSERT INTO t VALUES(2,'Q',NULL,3,0);",
    "UPDATE t SET w=x'ff' WHERE id=1; DELETE FROM t WHERE id=2; INSERT INTO t(id) VALUES(3)",
    "UPDATE t SET v='B',y=9223372036854775807 WHERE id=3"]
  yield ['composite delete/insert', `CREATE TABLE t(v,n,w,tenant,PRIMARY KEY(tenant,n)) WITHOUT ROWID;
    INSERT INTO t VALUES('A',42,x'11','db');`, del, "INSERT INTO t VALUES('A',42,x'22','db')"]
  yield ['multi-table', seed + 'CREATE TABLE z(k BLOB PRIMARY KEY, v TEXT);',
    edit + "; INSERT INTO z VALUES(x'0001','Z')", "UPDATE z SET v=NULL; DELETE FROM t"]
  const columns = ["v='表'", 'w=zeroblob(128)', 'x=-0.125', 'y=NULL']
  for (let mask = 1; mask < (1 << columns.length); mask++) {
    const changes = columns.filter((_, i) => mask & (1 << i)).join(',')
    yield ['mask ' + mask, seed, 'UPDATE t SET ' + changes, "UPDATE t SET v='A',x=0.75,w=x''"]
  }
}

async function compare(api, native) {
  let inversions = 0
  let chains = 0
  async function invert(t, label) {
    const result = api.codec(t, false)
    sameBytes(result.inverse, await native('invert', [t]), label + ' inverse')
    inversions++
    return result
  }
  for (const [name, setup, ...steps] of cases()) {
    const { packets, before, after } = database(setup, db => {
      const before = snapshot(db)
      const packets = steps.map(sql => transaction(db, sql))
      return { packets, before, after: snapshot(db) }
    })
    for (const [i, { t, p }] of packets.entries()) {
      const label = name + ' step ' + i
      assert(t.length && p.length, label)
      sameBytes((await invert(t, label)).patch, p, label + ' projection')
    }
    for (const kind of ['t', 'p']) {
      const label = name + ' group ' + kind
      const inputs = packets.map(pair => pair[kind])
      const output = api.group(inputs, kind === 'p')
      sameBytes(output, await native('group', inputs), label)
      const undo = kind === 't' ? { before, inverse: (await invert(output, label)).inverse } : undefined
      replay(setup, output, after, undo)
    }
    chains++
  }
  assert(inversions >= 86 && chains >= 28, 'missing legacy Session comparisons')
  console.log(`SQLite byte checks passed: invert T=${inversions}, changegroup T=${chains}, P=${chains}`)
  return { inversions, chainsPerFormat: chains }
}

async function policies(api, native) {
  const i = capture(schema, insert)
  const u = capture(seed, edit)
  const d = capture(seed, del)
  const numeric = 'CREATE TABLE t(k PRIMARY KEY, v TEXT);'
  const integer = capture(numeric, "INSERT INTO t VALUES(1, 'A')")
  const real = capture(numeric, "INSERT INTO t VALUES(1.0, 'A')")
  await assert.rejects(native('invert', [i.p]), /invert failed with SQLite 11\b/)
  await assert.rejects(native('group', [i.t, u.p]), /group failed with SQLite 1\b/)
  // SQLite drops the second incompatible operation. The library reports it.
  for (const kind of ['t', 'p']) {
    for (const [first, next] of [[i, i], [u, i], [d, u], [d, d]]) {
      const inputs = [first[kind], next[kind]]
      sameBytes(await native('group', inputs), first[kind], 'SQLite keeps first')
      assert.throws(() => api.group(inputs, kind === 'p'), /SequenceConflict/)
    }
    // SQLite's group compares serialized keys. The database and the
    // library treat INTEGER 1 and REAL 1.0 as the same key.
    const duplicate = [integer[kind], real[kind]]
    assert.throws(() => api.group(duplicate, kind === 'p'), /SequenceConflict/)
    const duplicateGroup = await native('group', duplicate)
    database(numeric, db => {
      const reasons = []
      const ok = db.applyChangeset(duplicateGroup, {
        onConflict(reason) {
          reasons.push(reason)
          return constants.SQLITE_CHANGESET_OMIT
        }
      })
      assert.equal(ok, true)
      assert.deepEqual(reasons, [constants.SQLITE_CHANGESET_CONFLICT])
    })
    // Keys 9 and 1 appear in hash-bucket order in SQLite 3.53.4.
    const other = 'INSERT INTO t(id) VALUES(9);'
    const inputs = [i[kind], capture(schema, other)[kind]]
    const grouped = api.group(inputs, kind === 'p')
    const reference = await native('group', inputs)
    sameBytes(reference, capture(schema, insert + other)[kind], 'SQLite hash order')
    assert.notEqual(Buffer.compare(grouped, reference), 0, 'key ordering')
    const expected = state(seed + other)
    replay(schema, reference, expected)
    replay(schema, grouped, expected)
  }
  // SQLite clears every new PK during inversion. The library swaps explicit
  // new keys, so only its double inverse retains the original NOCASE update.
  const { t } = capture(`CREATE TABLE t(k TEXT PRIMARY KEY COLLATE NOCASE, v TEXT);
    INSERT INTO t VALUES('x','A');`, "UPDATE t SET k='X', v='B'")
  const inverse = api.codec(t, false).inverse
  const reference = await native('invert', [t])
  // With BINARY collation both spellings coexist. This separately records
  // the DELETE and the old-key-only UPDATE emitted by the C inverter.
  const expected = capture(`CREATE TABLE t(k TEXT PRIMARY KEY, v TEXT);
    INSERT INTO t VALUES('X','B'), ('x','B');`, "DELETE FROM t WHERE k='X'; UPDATE t SET v='A'")
  sameBytes(reference, expected.t, 'SQLite NOCASE inverse')
  assert.notEqual(Buffer.compare(inverse, reference), 0, 'NOCASE inverse')
  assert.notEqual(Buffer.compare(await native('invert', [reference]), t), 0, 'SQLite drops new key')
  sameBytes(api.codec(inverse, false).inverse, t, 'NOCASE library double inverse')
  console.log('Separate policy checks passed: sequence conflicts, numeric keys, row order, NOCASE key swap')
}

export async function runNative(api, dir, count = 3000, seed = 39) {
  const work = mkdtempSync(join(process.env.RUNNER_TEMP || tmpdir(), 'sqlite-ref-'))
  try {
    return await withReference(compile(resolve(dir), work), async native => {
      const legacy = await compare(api, native)
      await policies(api, native)
      return { legacy, ...await applyOracle(api, native, count, seed) }
    })
  } finally {
    rmSync(work, { recursive: true, force: true, maxRetries: 3 })
  }
}

if (import.meta.main) {
  const { environment, loadApi } = await import('./oracle.mjs')
  assert.equal(process.argv.length, 3, 'expected a directory with sqlite3.c and sqlite3.h')
  console.log(JSON.stringify(environment()))
  console.log(JSON.stringify(await runNative(await loadApi(), process.argv[2])))
}
