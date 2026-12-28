// Database boundary for this example's fixed, application-owned DDL.
import assert from 'node:assert/strict'
import { DatabaseSync, constants } from 'node:sqlite'
import { isDeepStrictEqual } from 'node:util'

export function open(file, run) {
  const db = new DatabaseSync(file)
  try {
    return run(db)
  } finally {
    try {
      if (db.isTransaction) db.exec('ROLLBACK')
    } finally {
      db.close()
    }
  }
}

export function record(db, edits) {
  const session = db.createSession()
  try {
    db.exec('BEGIN IMMEDIATE')
    db.exec(edits)
    db.exec('COMMIT')
    return { t: session.changeset(), p: session.patchset() }
  } finally {
    // The session must be closed while its parent connection is still open.
    session.close()
  }
}

function cell(type, value) {
  switch (type) {
    case 'null': return ['n']
    case 'integer':
      assert.equal(typeof value, 'bigint')
      return ['i', value.toString()]
    case 'real': {
      const bits = new DataView(new ArrayBuffer(8))
      bits.setFloat64(0, value)
      return ['r', bits.getBigUint64(0).toString(16).padStart(16, '0')]
    }
    case 'text': return ['t', value]
    case 'blob': return ['b', value]
    default: throw new Error('Unexpected SQLite storage class')
  }
}

const quote = name => '"' + name.replaceAll('"', '""') + '"'

// table_xinfo does not provide a column's declared collation. Supply it from
// the application schema and cross-check indexed keys with index_xinfo.
const schema = [
  ['labels', ['NOCASE', 'BINARY', 'BINARY'], false],
  ['notes', ['BINARY', 'NOCASE', 'BINARY', 'BINARY'], true]
]

export function snapshot(db) {
  const tables = db.prepare(`
    SELECT name, wr FROM pragma_table_list
    WHERE schema='main' AND type='table' AND name NOT GLOB 'sqlite_*' ORDER BY name
  `).all()
  assert.deepEqual(tables.map(t => [t.name, t.wr]), [['labels', 1], ['notes', 0]])
  return [1, schema.map(([name, rules, integerPk]) => {
    const cols = db.prepare('SELECT * FROM pragma_table_xinfo(?) ORDER BY cid').all(name)
    assert.equal(cols.length, rules.length)
    assert(cols.every(c => !c.hidden))
    const keys = cols.filter(c => c.pk).sort((a, b) => a.pk - b.pk)
    if (integerPk) {
      assert.equal(keys.length, 1)
      assert.equal(keys[0].type, 'INTEGER')
    } else {
      const { name: pk } = db.prepare("SELECT name FROM pragma_index_list(?) WHERE origin='pk'").get(name)
      const index = db.prepare('SELECT cid, coll FROM pragma_index_xinfo(?) WHERE key=1 ORDER BY seqno').all(pk)
      assert.deepEqual(index.map(i => [i.cid, i.coll]), keys.map(c => [c.cid, rules[c.cid]]))
    }

    // Only TEXT and BLOB may pass through hex(). Invalid UTF-8 and embedded
    // NULs must survive, and a REAL must reach DataView as a binary64 value.
    const fields = cols.map(c => {
      const x = quote(c.name)
      return `typeof(${x}), CASE WHEN typeof(${x}) IN ('text','blob') THEN hex(${x}) ELSE ${x} END`
    })
    const order = keys.map(c => quote(c.name))
    const stmt = db.prepare(`SELECT ${fields} FROM ${quote(name)} ORDER BY ${order}`)
    stmt.setReadBigInts(true)
    stmt.setReturnArrays(true)
    const rows = stmt.all().map(row => cols.map((_, i) => cell(row[2 * i], row[2 * i + 1])))
    return [
      Buffer.from(name).toString('hex'), Buffer.from(cols.map(c => c.pk)).toString('hex'),
      rules, cols.filter(c => c.notnull).map(c => c.cid), integerPk, rows
    ]
  })]
}

export function verify(file, expected) {
  open(file, db => {
    const checks = db.prepare('PRAGMA integrity_check').all()
    assert.deepEqual(checks.map(c => c.integrity_check), ['ok'])
    assert.deepEqual(snapshot(db), expected, 'reopened database differs from expected state')
  })
}

// One atomic commit per file. Call inside open(), which rolls back *all*
// exceptional exits, including false returns converted to errors here.
export function commit(db, start, target, delta) {
  db.exec('BEGIN IMMEDIATE')
  const current = snapshot(db)
  if (!isDeepStrictEqual(start, target) && isDeepStrictEqual(current, target)) {
    db.exec('COMMIT')
    return 'already applied'
  }
  if (!isDeepStrictEqual(current, start)) throw new Error('Stale plan: read a new baseline and branches')

  const conflicts = []
  const ok = db.applyChangeset(delta, {
    onConflict(reason) {
      conflicts.push(reason)
      return constants.SQLITE_CHANGESET_ABORT
    }
  })
  if (!ok) throw new Error(`SQLite aborted changeset (conflicts: ${conflicts})`)
  assert.deepEqual(conflicts, [])
  assert.deepEqual(snapshot(db), target, 'state mismatch before commit')
  db.exec('COMMIT')
  return 'applied'
}
