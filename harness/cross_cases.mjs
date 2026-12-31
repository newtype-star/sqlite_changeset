// Check semantics on the JS reference before allowing its bytes to become
// the golden response on other targets. SQLite records the row fixtures.
import assert from 'node:assert/strict'
import { capture, sameBytes, random, hex, replay, state } from './sqlite.mjs'

const schema = 'CREATE TABLE t(k PRIMARY KEY,a,b);'
const blank = Buffer.from('54030100007400', 'hex')
const empty = Buffer.alloc(0)
const row = (key, a = "'A'", b = "x'00'") => 'INSERT INTO t VALUES(' + [key, a, b] + ');'
const insert = (key, a, b) => capture(schema, row(key, a, b))
const remove = (key, a, b) => capture(schema + row(key, a, b), 'DELETE FROM t')
const log = (...packets) => Buffer.concat(packets)
const fmt = patch => patch ? 'p' : 't'

// Adjacent events in a generated diff share one header. The named fixtures
// here have a one-byte table name, a one-byte width and C ordinal bytes.
function inGroup(first, next, width = 3) {
  const n = width + 4
  sameBytes(first.subarray(0, n), next.subarray(0, n), 'fixture header')
  return log(first, next.subarray(n))
}

function applyCases(run, { base, edit, more, second, removeFirst }) {
  const skipped = capture('CREATE TABLE u(k PRIMARY KEY);', 'INSERT INTO u VALUES(5)')
  const emptyU = Buffer.from('5401017500', 'hex')
  for (const patch of [false, true]) {
    const f = fmt(patch)
    const first = { op: 7, base, patch }
    // An empty u between t groups must not split the filter segment.
    const ignored = Buffer.from(emptyU)
    if (patch) ignored[0] = 0x50
    run({ ...first, filters: [true, false, true], actions: [1, 0],
      packets: [log(edit[f], ignored, more[f], skipped[f], removeFirst[f])] }, r => {
      assert.deepEqual(r.trace.map(e => e.filter ?? e.kind),
        patch ? ['74', '75', '74'] : ['74', 'Data', '75', '74', 'Data'])
      assert.deepEqual(r.counts, { inserts: 0, updates: 2, deletes: +patch,
        omitted: +!patch, filtered: 1, replaced: +!patch, conflicts: patch ? 0 : 2 })
      sameBytes(r.state, patch ? blank : insert(1, "'C'").t, 'filtered state')
      if (!patch) {
        const e = r.trace[1]
        assert.deepEqual([e.table, e.row, e.column, e.action], [2, 0, 1, 'Replace'])
        sameBytes(e.current, insert(1, "'B'").t, 'current row')
        sameBytes(e.incoming, more.t, 'incoming row')
      }
    })
    const priorWrite = log(second[f], remove(3)[f])
    for (const [action, fault] of [[1, 'InvalidAction'], [2, 'Aborted'], ['raise', 'CallbackFailed']]) {
      run({ ...first, packets: [priorWrite], actions: [action] }, r => {
        assert.deepEqual([r.error.table, r.error.row, r.error.column], [1, 0, null])
        assert.equal(r.trace.at(-1).kind, 'NotFound')
        assert.equal(r.trace.at(-1).current, null)
        sameBytes(r.state, base, 'rollback')
      }, fault)
    }
    run({ ...first, filters: ['raise'], packets: [edit[f]] }, r =>
      assert.deepEqual([r.error.table, r.error.row, r.error.column], [0, null, null]), 'CallbackFailed')
    run({ ...first, packets: [insert(1, 'NULL')[f]], actions: [1, 0],
      rules: [{ integerPk: true, notNull: [0, 1] }] }, r => {
      assert.deepEqual(r.trace.slice(1).map(e => e.kind), ['KeyConflict', 'Constraint'])
      assert.equal(r.counts.replaced, 0)
      assert.deepEqual(r.schema, [{ integerPk: true, notNull: [1], collations: [] }])
      sameBytes(r.state, base, 'constraint omit')
    })
    run({ ...first, packets: [second[f]], baseLimits: { maxRows: 1 } }, r =>
      assert.deepEqual([r.error.limit, r.error.observed], [1, 2]), 'RowLimit')
    run({ ...first, packets: [edit[f]], limits: { maxBytes: edit[f].length - 1 } },
      r => assert.match(r.error.code, /^LimitExceeded/), 'Invalid')
    const keyOnly = Buffer.from(patch
      ? '5003010000740017000100000000000000010000'
      : '54030100007400170001000000000000000100000100000000000000020000', 'hex')
    run({ ...first, packets: [keyOnly] }, r => assert.equal(r.trace.length, 1), 'KeyOnlyUpdate')
    run({ ...first, packets: [keyOnly], filters: [false] }, r => assert.equal(r.counts.filtered, 1))
    run({ ...first, packets: [empty] }, r => {
      assert.deepEqual(r.trace, [])
      sameBytes(r.state, base, 'empty replay')
    })
  }
  // A compact P delete locates key 0 at physical column 2.
  const nanKey = Buffer.from('500300000174000900027ff8000000000001', 'hex')
  run({ op: 7, patch: true, base: Buffer.from('54030000017400', 'hex'), packets: [nanKey] },
    r => assert.equal(r.error.column, 2), 'UnsupportedNumber')
  run({ op: 7, base, packets: [edit.t], baseLimits: { maxRows: -1 } },
    r => assert.equal(r.error.limit, -1), 'InvalidRowLimit')
  for (const key of ["'1'", "x'31'", '1.25']) {
    const rowid = { op: 7, base, rules: [{ integerPk: true }] }
    run({ ...rowid, packets: [remove(key).t] }, r => assert.equal(r.error.reason, 'NotFound'), 'Aborted')
    run({ ...rowid, packets: [insert(key).t] }, r => assert.equal(r.error.column, 0), 'UnsupportedNumber')
  }
}

function replacementCases(run) {
  const cases = [
    [0, '1', '1.0'], [0, '-0.0', '0.0'], [1, "'a'", "'A'"],
    [1, "CAST(x'610078' AS TEXT)", "CAST(x'41007a' AS TEXT)"],
    [2, "'x'", "'x  '"], [3, "'a-b-c'", "'abc'"]
  ]
  for (const [rule, before, after] of cases) {
    const old = insert(before), fresh = insert(after, "'B'")
    const del = remove(before), undo = remove(after, "'B'")
    const reverse = inGroup(undo.t, old.t)
    for (const patch of [false, true]) {
      const f = fmt(patch)
      const env = { base: old.t, rules: [{ collations: [rule] }], patch }
      const delta = inGroup(del[f], fresh[f])
      run({ ...env, op: 8, packets: [fresh.t] }, r => sameBytes(r.bytes, delta, 'replacement diff'))
      run({ ...env, op: 9, packets: [del[f], fresh[f]] }, r => {
        sameBytes(r.bytes, delta, 'schema group')
        assert.equal(r.counts.outputChanges, 2)
      })
      const invert = { ...env, op: 9, invert: true, packets: [delta] }
      if (patch) {
        run(invert, r => assert.equal(r.error.code, 'ExpectedChangeset'), 'Invalid')
      } else {
        run(invert, r => sameBytes(r.bytes, reverse, 'schema inverse'))
      }
      const locator = { ...env, op: 10, packets: [remove(after)[f], empty] }
      if (patch) {
        run(locator, r => sameBytes(r.state, blank, 'P logical locator'))
      } else {
        run(locator, r => {
          assert.equal(r.error.remote, false)
          assert.deepEqual(r.error.cause, { kind: 'OldMismatch', table: 0, row: 0, column: 0 })
        }, 'OnBranch')
      }
    }
  }
}

function branchCases(run, seed, { base, edit, second, removeFirst }) {
  const ddl = 'CREATE TABLE t(k,a,j,b,PRIMARY KEY(j,k)) WITHOUT ROWID;'
  const initial = "INSERT INTO t VALUES('a',0,'b',0);"
  const source = capture(ddl, initial).t
  const erased = capture(ddl + initial, 'DELETE FROM t')
  const side = (k, j, a, b) => capture(ddl,
    "INSERT INTO t VALUES('" + k + "'," + a + ",'" + j + "'," + b + ');')
  const rng = random(seed, 0)
  const x = "x'" + hex(rng, 7) + "'", y = "x'" + hex(rng, 9) + "'"
  const local = side('A', 'b', x, '9007199254740993')
  const remote = side('a', 'B', y, '-0.0')
  const values = (first, second) => [0, first, second, 0]
  for (const patch of [false, true]) {
    const f = fmt(patch)
    const left = inGroup(erased[f], local[f], 4)
    const right = inGroup(erased[f], remote[f], 4)
    const env = { op: 10, base: source, patch,
      rules: [{ collations: [1, 0, 1, 0], notNull: [2, 0] }], packets: [left, right] }
    for (const decisions of [[0, 0, 0], [0, 2, 3], [1, 2, 3], [2, 3, 1], [3, 3, 3], [1, 2, 2]]) {
      const [pk, a, b] = decisions
      const target = side(pk === 1 ? 'A' : 'a', pk === 2 ? 'B' : 'b',
        values(x, y)[a], values('9007199254740993', '-0.0')[b])
      run({ ...env, decisions }, r => {
        sameBytes(r.state, target.t, 'whole-key preview')
        assert.deepEqual(r.schema, [{ integerPk: false, notNull: [], collations: [[0, 1], [2, 1]] }])
        sameBytes(r.localState, local.t, 'local state')
        sameBytes(r.remoteState, remote.t, 'remote state')
        sameBytes(r.localDiff, inGroup(erased.t, local.t, 4), 'local net T')
        sameBytes(r.remoteDiff, inGroup(erased.t, remote.t, 4), 'remote net T')
        assert.deepEqual(r.report.conflicts, [0, 1, 3].map(column =>
          ({ kind: 'UpdateUpdateColumn', local: [0, 0], remote: [0, 0], column })))
        assert.deepEqual(r.trace.map(e => e.item), r.report.conflicts)
        assert.equal(r.pending, decisions.filter(d => !d).length)
        assert.equal(r.hasOutput, r.pending === 0)
        if (r.pending || pk === 3) assert.equal(r.bytes.length, 0)
        else sameBytes(r.bytes, inGroup(erased[f], target[f], 4), 'from base')
      })
    }
    run({ ...env, decisions: [2, 'raise'] }, r =>
      assert.deepEqual([r.error.table, r.error.row, r.error.column], [0, 0, 1]), 'CallbackFailed')
    run({ ...env, packets: [left, left] }, r => {
      assert.deepEqual(r.report.resolved.map(x => x.column), [0, 1, 3])
      sameBytes(r.bytes, left, 'convergence')
    })
    run({ ...env, limits: { maxBytes: left.length + right.length - 1 } },
      r => assert.match(r.error.code, /^LimitExceeded/), 'Invalid')

    const rules = [{ collations: [1] }]
    const lower = insert("'a'"), upper = insert("'A'")
    const del = remove("'a'")[f]
    const rename = inGroup(del, upper[f])
    const updateOld = capture(schema + row("'a'"), "UPDATE t SET a='new'")[f]
    const updateNew = capture(schema + row("'A'"), "UPDATE t SET a='new'")[f]
    const modified = insert("'A'", "'new'")
    run({ op: 10, base: lower.t, patch, rules, packets: [rename, updateOld] }, r => {
      assert.equal(r.pending, 0)
      assert.deepEqual(r.report.resolved, [{ kind: 'DisjointUpdateAutoMerged',
        local: [0, 0], remote: [0, 0], column: null }])
      sameBytes(r.bytes, inGroup(del, modified[f]), 'representation plus independent update')
    })
    if (patch) {
      run({ op: 10, base: lower.t, patch, rules, packets: [updateNew, empty] },
        r => sameBytes(r.bytes, updateOld, 'PatchUpdate uses a logical key'))
    }
    for (const choice of [0, 1, 2, 3]) {
      run({ op: 10, base: blank, patch, rules, packets: [lower[f], upper[f]], decisions: [choice] }, r => {
        assert.equal(r.report.conflicts[0].kind, 'InsertInsert')
        assert.equal(r.pending, +(choice === 0))
        sameBytes(r.state, [blank, lower.t, upper.t, blank][choice], 'whole-row decision')
      })
    }
    const tight = { op: 10, base, patch, baseLimits: { maxRows: 1 },
      packets: [log(removeFirst[f], second[f]), edit[f]] }
    run(tight, r => {
      assert.equal(r.pending, 1)
      sameBytes(r.state, inGroup(base, second.t), 'pending can display both rows')
    })
    run({ ...tight, decisions: [1] }, r => sameBytes(r.state, second.t, 'final one-row budget'))
    run({ ...tight, decisions: [3] }, r => assert.equal(r.error.observed, 2), 'RowLimit')
    const u = schema.replace('TABLE t', 'TABLE u')
    const uBase = row(1).replace('INTO t', 'INTO u')
    const update = a => capture(u + uBase, "UPDATE u SET a='" + a + "'")[f]
    run({ op: 10, base: log(capture(u, uBase).t, base), patch, decisions: [2],
      packets: [update('L'), log(update('R'), edit[f])] }, r => {
      assert.deepEqual(r.trace, [{ name: '75', item: { kind: 'UpdateUpdateColumn',
        local: [0, 0], remote: [1, 0], column: 1 }, choice: 'Remote' }])
      sameBytes(r.state, log(insert(1, "'B'").t, capture(u, uBase.replace("'A'", "'R'")).t),
        'canonical multi-table preview')
    })
    run({ op: 10, base, patch, packets: [empty, remove(9)[f]] }, r => {
      assert.equal(r.error.remote, true)
      assert.equal(r.error.cause.reason, 'NotFound')
    }, 'OnBranch')
    run({ op: 10, base, patch, remotePatch: !patch, packets: [empty, empty] },
      r => assert.equal(r.error.code, 'FormatMismatch'), 'Invalid')
  }
}

function boundaryCases(run, { base, edit, second, removeFirst }) {
  const upper = capture('CREATE TABLE T(k PRIMARY KEY,a,b);', "INSERT INTO T VALUES(1,'A',x'00');")
  // Fold before comparing, with no length-first or locale-dependent sort.
  const earlier = capture('CREATE TABLE Alpha(k PRIMARY KEY);', 'INSERT INTO Alpha VALUES(2)').t
  run({ op: 7, base: log(base, earlier), packets: [empty] },
    r => sameBytes(r.state, log(earlier, base), 'lexical table order'))
  const aDash = insert("'a-b'").t, zDash = insert("'z-z'").t
  run({ op: 7, base: inGroup(zDash, aDash), rules: [{ collations: [3] }], packets: [empty] },
    r => sameBytes(r.state, inGroup(aDash, zDash), 'custom comparator sign'))
  run({ op: 7, base: insert('9007199254740993').t, packets: [remove('9007199254740992.0').t] },
    r => assert.equal(r.error.reason, 'NotFound'), 'Aborted')
  for (const patch of [false, true]) {
    const f = fmt(patch)
    run({ op: 8, base: blank, baseLimits: { maxRows: 0 }, patch, packets: [base] },
      r => sameBytes(r.bytes, insert(1)[f], 'asymmetric budgets'))
    run({ op: 8, base, patch, packets: [upper.t] }, r =>
      assert.equal(r.error.code, 'SchemaMismatch'), 'Invalid')
    run({ op: 8, base, patch, targetRules: [{ notNull: [2] }], packets: [base] },
      r => assert.equal(r.error.code, 'SchemaMismatch'), 'Invalid')
    run({ op: 8, base, patch, packets: [blank], limits: { maxCells: 0 } },
      r => assert.match(r.error.code, /^LimitExceeded/), 'Invalid')
    if (patch) {
      // Building the full T as an intermediate would exceed both limits.
      run({ op: 8, base, patch, packets: [blank],
        limits: { maxCells: 1, maxBytes: removeFirst.p.length } },
        r => sameBytes(r.bytes, removeFirst.p, 'compact budget'))
    }
    run({ op: 9, base, patch, packets: [second[f], second[f]] },
      r => assert.equal(r.error.code, 'SequenceConflict'), 'Invalid')
    run({ op: 9, base, patch, packets: [second[f], remove(2)[f]], limits: { maxTables: 1 } },
      r => assert.match(r.error.code, /^LimitExceeded/), 'Invalid')
    for (const op of [8, 9, 10]) {
      run({ op, base, patch, packets: op === 8 ? [base] : [empty, empty] }, r => {
        assert(r.hasOutput)
        assert.equal(r.bytes.length, 0)
      })
    }
  }
  const textKey = key => insert("'" + key + "'").t
  const a = textKey('a'), b = textKey('b'), c = textKey('c')
  for (const [id, initial] of [[4, a], [5, inGroup(a, b)], [6, inGroup(inGroup(a, b), c)]]) {
    run({ op: 8, base: initial, packets: [blank], rules: [{ collations: [id] }] },
      r => assert.deepEqual([r.error.table, r.error.column], [0, 0]), 'InvalidCollation')
  }
  const duplicates = [b, a, textKey('B'), textKey('A')].reduce((x, y) => inGroup(x, y))
  run({ op: 7, base: duplicates, packets: [empty], rules: [{ collations: [1] }] },
    r => assert.equal(r.error.row, 2), 'DuplicateKey')
  const explicit = Buffer.from('5403010000740017000100000000000000010301410001000000000000000203014200', 'hex')
  run({ op: 9, base, packets: [explicit] },
    r => assert.equal(r.error.code, 'InvalidUpdate'), 'Invalid')
  run({ op: 9, base, invert: true, packets: [explicit] }, r =>
    sameBytes(r.bytes, capture(schema + row(1, "'B'"), "UPDATE t SET a='A'").t, 'explicit key inverse'))
  run({ op: 10, base, packets: [explicit, empty] }, r => {
    sameBytes(r.localDiff, edit.t, 'ignore explicit new key')
    sameBytes(r.state, insert(1, "'B'").t, 'retained old key')
  })
}

// Both branches remove a low range and insert at the high end. Equal
// subtrees can survive under different parents. Check the complete net T
// streams and the chosen result against independent SQL, in addition to
// comparing every output byte between targets.
function rotatedBranches(run, seed) {
  const rng = random(seed, 1)
  const records = (start, n) => Array.from({ length: n }, (_, i) =>
    row(start + i, "x'" + hex(rng, 4) + "'", String(9007199254740993n + BigInt(i)))).join('')
  const initial = records(0, 127)
  const setup = schema + initial
  const left = "DELETE FROM t WHERE k<41; UPDATE t SET a='left' WHERE k IN(91,113);" +
    records(128, 32)
  const right = "DELETE FROM t WHERE k BETWEEN 41 AND 72; UPDATE t SET a='right' WHERE k=91;" +
    'UPDATE t SET b=-0.0 WHERE k=113;' + records(160, 8)
  const base = capture(schema, initial).t
  const lhs = capture(setup, left), rhs = capture(setup, right)
  const expected = state(setup + left + right)
  for (const patch of [false, true]) {
    const f = fmt(patch)
    run({ op: 10, base, patch, packets: [lhs[f], rhs[f]], decisions: [2] }, r => {
      assert.deepEqual(r.report.conflicts, [{ kind: 'UpdateUpdateColumn',
        local: [0, 41], remote: [0, 32], column: 1 }])
      assert.deepEqual(r.report.resolved, [{ kind: 'DisjointUpdateAutoMerged',
        local: [0, 42], remote: [0, 33], column: null }])
      replay(setup, r.localDiff, state(setup + left))
      replay(setup, r.remoteDiff, state(setup + right))
      replay(schema, r.state, expected)
      replay(setup, r.bytes, expected)
    })
  }
}

export function snapshotCases(add, seed) {
  // oracle.mjs is also imported by the benchmarks. Do not open a database
  // or retain a fixture unless the cross-target suite is actually requested.
  const input = schema + row(1)
  const rows = {
    base: insert(1).t, second: insert(2), removeFirst: remove(1),
    edit: capture(input, "UPDATE t SET a='B'"),
    more: capture(input, "UPDATE t SET a='C'")
  }
  function run(command, check, error = null) {
    add(command, result => {
      assert.equal(result.error?.kind ?? null, error, JSON.stringify(result.error))
      check(result)
    })
  }
  applyCases(run, rows)
  replacementCases(run)
  branchCases(run, seed, rows)
  boundaryCases(run, rows)
  rotatedBranches(run, seed)
}
