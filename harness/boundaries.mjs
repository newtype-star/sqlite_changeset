// Pinned Node 24.22.1 / SQLite 3.53.4 observations. Keep exceptional
// semantics separate from the random successful roundtrip population.
import assert from 'node:assert/strict'
import { constants as C } from 'node:sqlite'
import { capture, database, list, record, replay, sameBytes, snapshot, state } from './sqlite.mjs'

function generated(kind) {
  return {
    setup: `CREATE TABLE t(id INTEGER PRIMARY KEY, a INT,
      b INT GENERATED ALWAYS AS (a * 2) ${kind}); INSERT INTO t(id, a) VALUES(1, 10);`,
    forward: 'UPDATE t SET a=20',
    reverse: 'UPDATE t SET a=10'
  }
}

function manyKeys(n) {
  const keys = list(n, i => 'k' + i)
  return {
    setup: `CREATE TABLE t(${keys}, v, PRIMARY KEY(${keys}));
      INSERT INTO t VALUES(${list(n, i => i)}, 11);`,
    forward: 'UPDATE t SET v=12',
    reverse: 'UPDATE t SET v=11'
  }
}

const ordinary = {
  virtual: generated('VIRTUAL'),
  stored: generated('STORED'),
  sparseOrdinals: {
    setup: 'CREATE TABLE t(a,b,c, PRIMARY KEY(a,a,b)); INSERT INTO t VALUES(1,2,3);',
    forward: 'DELETE FROM t', reverse: 'INSERT INTO t VALUES(1,2,3)'
  },
  wrappedOrdinal: manyKeys(256),
  longPayload: {
    setup: 'CREATE TABLE ""(k PRIMARY KEY, v, w, x);',
    forward: `INSERT INTO "" VALUES(-9223372036854775808, zeroblob(16383),
      CAST(zeroblob(16384) AS TEXT), CAST(x'80fffe00c0af' AS TEXT))`,
    reverse: 'DELETE FROM ""'
  }
}

// This NOCASE key change produces an INSERT plus an UPDATE. Extract the
// latter too, so the INSERT conflict cannot mask the key-only P behavior.
// Compare with a separate reverse UPDATE and a real DELETE of the new row.
function nocase(withValue) {
  const schema = 'CREATE TABLE t(k TEXT COLLATE NOCASE PRIMARY KEY, v TEXT);'
  const setup = schema + "INSERT INTO t VALUES('a','x');"
  const v = withValue ? 'y' : 'x'
  const after = schema + `INSERT INTO t VALUES('A','${v}');`
  const pair = capture(setup, `UPDATE t SET k='A', v='${v}'`)
  const reverse = capture(after, "UPDATE t SET k='a', v='x'")
  const added = capture(schema, `INSERT INTO t VALUES('A','${v}')`)
  const removed = capture(after, 'DELETE FROM t')
  const header = 6 // T/P, width, two PK bytes, 't', NUL
  const lone = {}
  for (const fmt of ['t', 'p']) {
    const bytes = pair[fmt]
    const start = added[fmt].length
    sameBytes(bytes.subarray(0, start), added[fmt], 'NOCASE insert')
    assert.equal(bytes[start], 0x17)
    lone[fmt] = new Uint8Array([...bytes.slice(0, header), ...bytes.slice(start)])
  }
  assert.equal(reverse.t[header], 0x17)
  lone.inverse = reverse.t.slice(0, lone.t.length)
  pair.inverse = new Uint8Array([...removed.t, ...lone.inverse.slice(header)])
  return { setup, pair, lone, preserved: state(setup + `UPDATE t SET v='${v}'`) }
}

export function fixedPairs() {
  const pairs = Object.values(ordinary).map(record)
  for (const changed of [true, false]) {
    const { pair, lone } = nocase(changed)
    pairs.push(pair, lone)
  }
  return pairs
}

function refused(setup, bytes, reason, errcode) {
  database(setup, db => {
    const before = snapshot(db)
    const reasons = []
    const attempt = () => db.applyChangeset(bytes, {
      onConflict(code) {
        reasons.push(code)
        return C.SQLITE_CHANGESET_ABORT
      }
    })
    if (errcode) assert.throws(attempt, { code: 'ERR_SQLITE_ERROR', errcode })
    else assert.equal(attempt(), false)
    assert.deepEqual(reasons, reason ? [reason] : [])
    assert.deepEqual(snapshot(db), before, 'rejected log must roll back')
  })
}

function nativeConflicts(api, checkPair) {
  const schema = 'CREATE TABLE t(k PRIMARY KEY, v, untouched UNIQUE);'
  const setup = schema + "INSERT INTO t VALUES(1,'A',x'007f');"
  const divergent = schema + "INSERT INTO t VALUES(1,'X',x'99');"
  const edit = capture(setup, "UPDATE t SET v='B'")
  const add = capture(schema, "INSERT INTO t VALUES(1,'A',x'007f')")
  const a = checkPair(api, add)
  const u = checkPair(api, edit)
  refused(divergent, u.round, C.SQLITE_CHANGESET_DATA)
  replay(divergent, u.patch, state(divergent + "UPDATE t SET v='B'"))
  const untouched = setup + "UPDATE t SET untouched=x'99';"
  replay(untouched, u.round, state(untouched + "UPDATE t SET v='B'"))
  for (const bytes of [u.round, u.patch]) refused(schema, bytes, C.SQLITE_CHANGESET_NOTFOUND)
  for (const bytes of [a.round, a.patch]) {
    refused(setup, bytes, C.SQLITE_CHANGESET_CONFLICT)
    refused(setup + 'UPDATE t SET k=2', bytes, C.SQLITE_CHANGESET_CONSTRAINT)
  }
  const fk = `PRAGMA foreign_keys=ON; CREATE TABLE p(id INTEGER PRIMARY KEY);
    CREATE TABLE c(id INTEGER PRIMARY KEY, f INT REFERENCES p);`
  const child = capture(fk + 'INSERT INTO p VALUES(1)', 'INSERT INTO c VALUES(2,1)')
  const c = checkPair(api, child)
  for (const bytes of [c.round, c.patch]) refused(fk, bytes, C.SQLITE_CHANGESET_FOREIGN_KEY, 19)
}

export function boundaries(api, checkPair, check) {
  const labels = []
  const test = (label, run) => {
    check(label, run)
    labels.push(label)
  }
  for (const [label, plan] of Object.entries(ordinary)) {
    test(label, () => {
      const pair = record(plan)
      const t = checkPair(api, pair)
      for (const bytes of [t.round, t.patch]) {
        if (label === 'virtual' || label === 'stored') assert.equal(bytes[1], 2)
        if (label === 'sparseOrdinals') assert.deepEqual([...bytes.slice(2, 5)], [1, 3, 0])
        if (label === 'wrappedOrdinal') assert.deepEqual([...bytes.slice(256, 260)], [254, 255, 0, 0])
      }
      replay(plan.setup, t.round, pair.after, { before: pair.before, inverse: t.inverse })
      replay(plan.setup, t.patch, pair.after)
    })
  }
  test('visibleKeyLimit', () => {
    // The 257th ordinal wraps to 1, so 256 nonzero PK bytes remain.
    const pair = record(manyKeys(257))
    for (const bytes of [pair.t, pair.p]) {
      assert.deepEqual([...bytes.slice(256, 261)], [254, 255, 0, 1, 0])
      replay(pair.setup, bytes, pair.after)
      assert.throws(() => api.codec(bytes, bytes === pair.p), /InvalidPrimaryKey/)
    }
  })
  test('nullKeyOmitted', () => {
    const setup = 'CREATE TABLE t(k PRIMARY KEY, v);'
    const edit = 'INSERT INTO t VALUES(NULL,42)'
    const pair = capture(setup, edit)
    assert.notDeepEqual(state(setup), state(setup + edit))
    assert.equal(pair.t.length + pair.p.length, 0)
    const t = checkPair(api, pair)
    assert.equal(t.inverse.length, 0)
    assert.equal(t.tables, 0)
  })
  for (const changed of [true, false]) {
    test(changed ? 'nocaseWithValue' : 'nocaseKeyOnly', () => {
      const { setup, pair, lone, preserved } = nocase(changed)
      const full = checkPair(api, pair)
      const single = checkPair(api, lone)
      for (const bytes of [full.round, full.patch]) refused(setup, bytes, C.SQLITE_CHANGESET_CONFLICT)
      if (changed) {
        for (const bytes of [single.round, single.patch]) replay(setup, bytes, preserved)
      } else {
        refused(setup, single.round, null, 1)
        refused(setup, single.patch, null, 11)
      }
    })
  }
  test('signedZero', () => {
    const setup = 'CREATE TABLE t(k PRIMARY KEY, v); INSERT INTO t VALUES(-0.0,1);'
    const changed = capture(setup, 'UPDATE t SET k=0.0,v=2')
    const kept = record({ setup, forward: 'UPDATE t SET v=2', reverse: 'UPDATE t SET v=1' })
    sameBytes(changed.t, kept.t, 'the T log omits the changed zero sign')
    assert.notDeepEqual(changed.p, kept.p)
    assert.notDeepEqual(state(setup + 'UPDATE t SET k=0.0,v=2'), kept.after)
    const t = checkPair(api, kept)
    const p = api.codec(changed.p, true)
    sameBytes(p.round, changed.p, 'positive zero P')
    for (const bytes of [t.round, t.patch, p.round]) replay(setup, bytes, kept.after)
  })
  test('sameNameDifferentWidths', () => {
    const setup = 'CREATE TABLE t(k PRIMARY KEY, a, b)'
    const a = capture('CREATE TABLE t(k PRIMARY KEY, a)', 'INSERT INTO t VALUES(1,2)')
    const b = capture(setup, 'INSERT INTO t VALUES(2,3,4)')
    const concat = key => new Uint8Array([...a[key], ...b[key]])
    const t = checkPair(api, { t: concat('t'), p: concat('p') })
    assert.equal(t.tables, 2)
    for (const fmt of ['t', 'p']) {
      refused(setup, fmt === 't' ? t.round : t.patch, null, 25)
      assert.throws(() => api.group([a[fmt], b[fmt]], fmt === 'p'), /SchemaMismatch/)
    }
  })
  test('sqliteConflictReasons', () => nativeConflicts(api, checkPair))
  return labels
}
