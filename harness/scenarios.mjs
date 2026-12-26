import assert from 'node:assert/strict'
import {
  apply, capture, changed, database, hex, list, pick, quote, random, record,
  replay, sameBytes, scenario, snapshot, state, transaction, value
} from './sqlite.mjs'
import { boundaries, fixedPairs } from './boundaries.mjs'

const insert = (name, row) => `INSERT INTO ${name} VALUES(${row});`
const remove = (name, key) => `DELETE FROM ${name} WHERE ${key};`
const update = (name, key, values) => `UPDATE ${name} SET ${values} WHERE ${key};`

function triggered(rng) {
  const id = hex(rng, 8)
  const [added, edited, deleted] = list(3, j => [`'${id}-${j}'`, value(rng), value(rng)])
  const seed = ([k, v, w]) => insert('src', [k, v, w]) + insert('dest', [k, w, v])
  const edit = v => update('src', 'k=' + edited[0], 'v=' + v)
  return {
    setup: 'CREATE TABLE src(k PRIMARY KEY, v, w); CREATE TABLE dest(k PRIMARY KEY, v, w);' +
      seed(edited) + seed(deleted),
    triggers: `
      CREATE TRIGGER log_i AFTER INSERT ON src BEGIN
        INSERT INTO dest VALUES(new.k, new.w, new.v);
      END;
      CREATE TRIGGER log_u AFTER UPDATE ON src BEGIN
        UPDATE dest SET w=new.v WHERE k=old.k;
      END;
      CREATE TRIGGER log_d AFTER DELETE ON src BEGIN
        DELETE FROM dest WHERE k = old.k;
      END;`,
    forward: insert('src', added) + edit(changed(rng, edited[1])) + remove('src', 'k=' + deleted[0]),
    reverse: remove('src', 'k=' + added[0]) + edit(edited[1]) + insert('src', deleted),
    tables: 2, indirect: 3, inserts: 2, updates: 2, deletes: 2,
    dropped: 6, width: 3, composite: false
  }
}

function sample(index, rng) {
  const stratum = index % 24
  if (stratum === 5) return triggered(rng)
  const tables = stratum === 4 ? 3 : 1 + rng(2)
  const plan = {
    tables, setup: '', forward: '', reverse: '', inserts: 0, updates: 0,
    deletes: 0, dropped: 0, indirect: 0, width: 0, composite: false
  }
  for (let i = 0; i < tables; i++) {
    const wide = i === 0 && stratum < 4
    const width = wide ? [127, 128, 256, 257 + rng(24)][stratum] : 4 + rng(9)
    const columns = list(width, j => 'c' + j)
    const name = quote(i === 0 && stratum === 6 ? '' :
      (stratum === 7 ? '表"🦊'.repeat(32) : 't') + i + hex(rng, 5))
    const composite = wide || stratum === 8 || rng(3) !== 0
    const keys = composite ? [width - 1, 0, 1 + rng(width - 2)] : [rng(width)]
    const fields = columns.map((_, j) => j).filter(j => !keys.includes(j))
    const storage = composite || rng(2) ? ' WITHOUT ROWID' : ''
    plan.setup += `CREATE TABLE ${name}(${columns}, PRIMARY KEY(${keys.map(k => columns[k])}))${storage};`
    plan.width = Math.max(plan.width, width)
    plan.composite ||= composite
    const rows = wide ? 3 : 1 + rng(5)
    for (let j = 0; j < rows; j++) {
      // One edit per key. The wide-table stratum always includes all three
      // operations and a compact P DELETE with non-contiguous keys.
      const op = wide ? j : rng(3)
      const row = columns.map(() => wide ? String(rng(10)) : value(rng))
      row[keys[0]] = `'${j}-${hex(rng, 6)}'`
      if (composite) {
        row[keys[1]] = pick(rng, ['-9223372036854775808', '9223372036854775807', '9007199254740993'])
        row[keys[2]] = pick(rng, ['-1.25', '0.0', `x'${hex(rng, 7)}'`])
      }
      const where = keys.map(k => columns[k] + '=' + row[k]).join(' AND ')
      if (op !== 0) plan.setup += insert(name, row)
      if (op === 0) {
        plan.forward += insert(name, row)
        plan.reverse += remove(name, where)
        plan.inserts++
      } else if (op === 1) {
        const mask = fields.filter(() => rng(wide ? 16 : 3) === 0)
        if (!mask.length) mask.push(pick(rng, fields))
        plan.forward += update(name, where, mask.map(k => columns[k] + '=' + changed(rng, row[k])))
        plan.reverse += update(name, where, mask.map(k => columns[k] + '=' + row[k]))
        plan.dropped += mask.length
        plan.updates++
      } else {
        plan.forward += remove(name, where)
        plan.reverse += insert(name, row)
        plan.dropped += fields.length
        plan.deletes++
      }
    }
  }
  return plan
}

function checkPair(api, pair, expected) {
  const t = api.codec(pair.t.slice(), false)
  const p = api.codec(pair.p.slice(), true)
  sameBytes(t.round, pair.t, 'T roundtrip')
  sameBytes(t.patch, pair.p, 'T → P')
  sameBytes(p.round, pair.p, 'P roundtrip')
  sameBytes(p.patch, pair.p, 'P output')
  assert.equal(p.inverse.length, 0)
  if (pair.inverse) sameBytes(t.inverse, pair.inverse, 'reverse SQL session')
  for (const result of [t, p]) {
    assert.equal(result.patchBytes, pair.p.length)
    if (expected) {
      assert.equal(result.changes, expected.inserts + expected.updates + expected.deletes)
      assert.equal(result.tables, expected.tables)
      assert.equal(result.indirect, expected.indirect)
    }
  }
  if (expected) assert.equal(t.dropped, expected.dropped)
  assert.equal(p.dropped, 0)
  return t
}

function verifyDiff(api, plan) {
  const pair = record(plan)
  const result = checkPair(api, pair, plan)
  replay(pair.setup, result.round, pair.after, { before: pair.before, inverse: result.inverse })
  replay(pair.setup, result.patch, pair.after)
  return pair.t
}

export function fixtures() {
  const plans = [1, 3, 4, 5, 6, 7, 8].map(i => sample(i, random(39, i)))
  const pairs = [...plans.map(record), ...fixedPairs()]
  return [new Uint8Array(), ...pairs.flatMap(({ t, p }) => [t, p])]
}

export function diff(api, cases = 3000, seed = 39) {
  const distinct = new Set()
  const stats = {
    cases, seed, inserts: 0, updates: 0, deletes: 0, indirect: 0,
    composite: 0, multiTable: 0, width128: 0, width256: 0
  }
  for (let i = 0; i < cases; i++) {
    scenario('diff', seed, cases, i + 1, () => {
      const plan = sample(i, random(seed, i))
      const source = verifyDiff(api, plan)
      assert(source.length > 0, 'random case did not record a change')
      distinct.add(Buffer.from(source).toString('base64'))
      for (const k of ['inserts', 'updates', 'deletes', 'indirect']) stats[k] += plan[k]
      stats.composite += Number(plan.composite)
      stats.multiTable += Number(plan.tables > 1)
      stats.width128 += Number(plan.width === 128)
      stats.width256 += Number(plan.width >= 256)
    })
  }
  stats.distinctChangesets = distinct.size
  assert.equal(stats.distinctChangesets, cases, 'generated duplicate changeset')
  stats.boundaries = boundaries(api, checkPair, (label, run) =>
    scenario('diff', seed, cases, 'boundary/' + label, run))
  return stats
}

// Every chain starts with all five legal ordered pairs. Later transactions
// can revisit any subset of the rows. Data values and masks are independently
// randomized. The expected state always comes from running the SQL.
const chainDDL = `
  CREATE TABLE q(k, a, tenant, b, shard, c, PRIMARY KEY(shard,k,tenant)) WITHOUT ROWID;
  CREATE TABLE n(k PRIMARY KEY, a, b, c);`

export function chain(index, rng) {
  const steps = 2 + index % 5
  const sql = Array(steps).fill('')
  let setup = chainDDL
  const start = ['IU', 'ID', 'UU', 'UD', 'DI', 'DI', 'UU', 'IU']
  const keys = [
    "x'61'", "x'61'", "'a'", "'a'",
    '9007199254740992.0', '9007199254740993', '9223372036854775807', '-0.25'
  ]
  for (let i = 0; i < start.length; i++) {
    const table = i < 4 ? 'q' : 'n'
    const k = keys[i]
    const shard = i % 2 ? '1.25' : '-9223372036854775808'
    const tenant = "'zone'"
    const where = 'k=' + k + (table === 'q' ? ` AND shard=${shard} AND tenant=${tenant}` : '')
    const add = ([a, b, c], stored = k) => insert(table, table === 'q'
      ? [stored, a, tenant, b, shard, c] : [stored, a, b, c])
    const fresh = () => list(3, () => value(rng))
    const initial = fresh()
    let row = start[i][0] === 'I' ? null : initial.slice()
    if (row) setup += add(row)
    for (let step = 0; step < steps; step++) {
      if (step > 1 && i > 0 && rng(3) === 0) continue
      const op = start[i][step] ?? (!row ? 'I' : rng(3) === 0 ? 'D' : 'U')
      if (op === 'I') {
        row = i === 4 && step === 1 ? initial.slice() : fresh()
        // Half of these delete/insert pairs preserve the value while
        // changing the storage class of the exactly representable 2^53.
        const asInteger = i === 4 && step === 1 && index % 2 === 0
        sql[step] += add(row, asInteger ? '9007199254740992' : k)
      } else if (op === 'D') {
        sql[step] += remove(table, where)
        row = null
      } else {
        const restore = i === 6 && step === 1
        const mask = step < 2 && i === 2 ? 1 << step : step < 2 && i === 6 ? 1 : 1 + rng(7)
        const values = []
        for (const [column, name] of ['a', 'b', 'c'].entries()) {
          if (mask & (1 << column)) {
            row[column] = restore ? initial[column] : changed(rng, row[column])
            values.push(name + '=' + row[column])
          }
        }
        sql[step] += update(table, where, values)
      }
    }
  }
  return database(setup, db => {
    const before = snapshot(db)
    const pairs = sql.map(statement => transaction(db, statement))
    return { setup, before, pairs, after: snapshot(db) }
  })
}

function rejectSequences(api) {
  const schema = 'CREATE TABLE t(k PRIMARY KEY, a, b);'
  const add = 'INSERT INTO t VALUES(1,2,3);'
  const setup = schema + add
  const ops = {
    I: capture(schema, add),
    U: capture(setup, 'UPDATE t SET a=4'),
    D: capture(setup, 'DELETE FROM t')
  }
  const invalid = ['II', 'UI', 'DU', 'DD']
  for (const fmt of ['t', 'p']) {
    const group = sequence => api.group([...sequence].map(op => ops[op][fmt]), fmt === 'p')
    for (const sequence of invalid) assert.throws(() => group(sequence), /SequenceConflict/)
    assert.equal(group('ID').length, 0)
    const same = group('DI')
    if (fmt === 't') assert.equal(same.length, 0)
    replay(setup, same, state(setup))
  }
  const changed = setup + 'UPDATE t SET a=4;'
  const restore = capture(changed, 'UPDATE t SET a=2')
  const partial = capture(changed, 'UPDATE t SET a=2,b=5')
  assert.equal(api.group([ops.U.t, restore.t], false).length, 0)
  sameBytes(api.group([ops.U.t, partial.t], false), capture(setup, 'UPDATE t SET b=5').t,
    'reverted column disappears from the T mask')
  return invalid
}

// An UPDATE cannot change the stored representation of an SQLite key.
// A replacement is one indexed identity but can require two wire records.
export function replacements() {
  const schema = 'CREATE TABLE t(k, a, shard, b, PRIMARY KEY(shard, k)) WITHOUT ROWID;'
  const pairs = [
    ['1', '1.0'], ['1.0', '1'], ['-0.0', '0.0'], ['0.0', '0'],
    ['9007199254740992', '9007199254740992.0'], ['-9223372036854775808.0', '-9223372036854775808']
  ]
  const entry = k => "INSERT INTO t VALUES(" + k + ",1,x'7f',2);"
  return pairs.map(([before, after]) => {
    const setup = schema + entry(before)
    const result = schema + entry(after)
    const edits = ['DELETE FROM t', entry(after), 'UPDATE t SET a=7', 'UPDATE t SET b=3',
      'DELETE FROM t', entry(before)]
    return database(setup, db => ({
      setup, schema, result, before: snapshot(db),
      log: edits.map(sql => ({ ...transaction(db, sql), state: snapshot(db) })),
      equivalent: capture(result, 'UPDATE t SET a=4'),
      edit: capture(setup, 'UPDATE t SET a=4'),
      add: capture(schema, entry(before))
    }))
  })
}

function checkReplacements(api) {
  const inputs = replacements()
  let prefixes = 0
  for (const x of inputs) {
    const { setup, before, log, result, schema } = x
    assert.notDeepEqual(before, state(result), 'the two keys must differ in storage')
    for (const fmt of ['t', 'p']) {
      const patch = fmt === 'p'
      const rollback = bytes => patch ? undefined : { before, inverse: api.codec(bytes, false).inverse }
      const packets = []
      database(setup, db => {
        for (const step of log) {
          packets.push(step[fmt])
          apply(db, step[fmt])
          assert.deepEqual(snapshot(db), step.state)
          const merged = api.group(packets, patch)
          replay(setup, merged, step.state, rollback(merged))
          sameBytes(api.group([merged], patch), merged, 'replacement regrouping')
          prefixes++
        }
      })
      // A patch identifies its row using a numerically equivalent value.
      // That is not an instruction to rewrite an earlier INSERT's key.
      const incoming = [x.add[fmt], x.equivalent[fmt]]
      const expected = state(setup + 'UPDATE t SET a=4')
      database(schema, db => {
        for (const packet of incoming) apply(db, packet)
        assert.deepEqual(snapshot(db), expected)
      })
      replay(schema, api.group(incoming, patch), expected)
      const replacement = api.group(log.slice(0, 2).map(p => p[fmt]), patch)
      const applied = state(result + 'UPDATE t SET a=4')
      for (const local of [true, false]) {
        const args = local ? [replacement, x.edit[fmt]] : [x.edit[fmt], replacement]
        // P no longer has the old column mask, so prefer the independent edit.
        const policy = patch ? (local ? 'PreferRemote' : 'PreferLocal') : 'AbortOnConflict'
        const { bytes } = api.merge(...args, policy, patch)
        replay(setup, bytes, applied, rollback(bytes))
      }
    }
  }
  const keyOnly = 'CREATE TABLE t(k PRIMARY KEY);'
  const insert = 'INSERT INTO t VALUES(1)'
  const del = capture(keyOnly + insert, 'DELETE FROM t')
  const add = capture(keyOnly, insert)
  for (const fmt of ['t', 'p']) assert.equal(api.group([del[fmt], add[fmt]], fmt === 'p').length, 0)
  return { keys: inputs.length, prefixes, branches: inputs.length * 4, equivalentLocators: inputs.length * 2 }
}

export function changegroup(api, cases = 2000, seed = 39) {
  const stats = { cases, seed, transactions: 0, byLength: {}, legal: ['IU', 'ID', 'UU', 'UD', 'DI'] }
  for (let i = 0; i < cases; i++) {
    scenario('changegroup', seed, cases, i + 1, () => {
      const { setup, before, after, pairs } = chain(i, random(seed, i))
      // Replaying each transaction is a separate oracle from the SQL source.
      // Compare both with the single merged packet on independent databases.
      for (const f of ['t', 'p']) {
        database(setup, db => {
          for (const pair of pairs) apply(db, pair[f])
          assert.deepEqual(snapshot(db), after, f + ' sequential apply vs SQL')
        })
      }
      const t = api.group(pairs.map(pair => pair.t), false)
      const p = api.group(pairs.map(pair => pair.p), true)
      const { inverse } = api.codec(t, false)
      replay(setup, t, after, { before, inverse })
      replay(setup, p, after)
      stats.transactions += pairs.length
      stats.byLength[pairs.length] = (stats.byLength[pairs.length] ?? 0) + 1
    })
  }
  stats.replacements = checkReplacements(api)
  stats.rejected = scenario('changegroup', seed, cases, 'matrix', () => rejectSequences(api))
  return stats
}

const branchCases = [
  'DisjointUpdateAutoMerged', 'UpdateUpdateColumn', 'InsertInsert', 'UpdateDelete',
  'DeleteUpdate', 'ConvergentDelete', 'IdenticalInsert', 'ConvergentUpdateColumn',
  'TwoConflictingColumns', 'IntegerVsReal', 'DistinctKeys'
]
const policies = ['AbortOnConflict', 'PreferLocal', 'PreferRemote']
const reversed = {
  AbortOnConflict: 'AbortOnConflict', PreferLocal: 'PreferRemote', PreferRemote: 'PreferLocal',
  UpdateDelete: 'DeleteUpdate', DeleteUpdate: 'UpdateDelete',
  InsertUpdate: 'UpdateInsert', UpdateInsert: 'InsertUpdate',
  InsertDelete: 'DeleteInsert', DeleteInsert: 'InsertDelete'
}

// Each branch location is [table index, physical row in normalized output].
function decision(kind, column = null, local = [0, 0], remote = [0, 0]) {
  return { kind, column, local, remote }
}

function reverseDecision({ kind, column, local, remote }) {
  return decision(reversed[kind] ?? kind, column, remote, local)
}

export function branches(index, rng) {
  const label = branchCases[index % branchCases.length]
  const schema = `
    CREATE TABLE t(k, a, tenant, b, shard, c, d, PRIMARY KEY(shard,k,tenant)) WITHOUT ROWID;
    CREATE TABLE side(k PRIMARY KEY, payload);`
  const k = pick(rng, ['9007199254740993', '-9223372036854775808', '2.25', "x'6100'"])
  const tenant = `x'${hex(rng, 4)}'`
  const key = `k=${k} AND tenant=${tenant} AND shard=1`
  const add = (a, b, c, d) => insert('t', [k, a, tenant, b, 1, c, d])
  const edit = values => update('t', key, values)
  const del = remove('t', key)
  const x = value(rng), y = value(rng), l = value(rng), r = value(rng)
  const other = changed(rng, x)
  // Each device also writes an unrelated key. Dropping the losing branch
  // wholesale would lose that row, even for a DELETE/UPDATE conflict.
  const sideL = insert('side', [1, value(rng)])
  const sideR = insert('side', [2, value(rng)])
  const setup = schema + (label.endsWith('Insert') ? '' :
    add("'base a'", "'base b'", "'base c'", "'base d'"))
  let left, right
  const conflicts = [], resolved = []
  let bothUpdates = false
  switch (label) {
    case 'InsertInsert':
    case 'IdenticalInsert':
      left = add(x, y, l, r)
      right = add(label === 'InsertInsert' ? other : x, y, l, r)
      if (label === 'InsertInsert') conflicts.push(decision(label))
      else resolved.push(decision(label))
      break
    case 'ConvergentDelete':
      left = right = del
      resolved.push(decision(label))
      break
    case 'UpdateDelete':
    case 'DeleteUpdate':
      left = label === 'UpdateDelete' ? edit('a=' + x) : del
      right = label === 'DeleteUpdate' ? edit('b=' + y) : del
      conflicts.push(decision(label))
      break
    case 'DistinctKeys':
      left = right = ''
      break
    default: {
      bothUpdates = true
      // Overlapping edits also change c and d independently. For these
      // UPDATEs SQL can express the policy by running the winner last.
      const lc = 'c=' + l, rd = 'd=' + r
      left = edit(`a=${x},${lc}`)
      right = edit(`a=${other},${rd}`)
      if (label === 'DisjointUpdateAutoMerged') {
        right = edit(`b=${y},${rd}`)
        resolved.push(decision(label))
      }
      if (label === 'ConvergentUpdateColumn') {
        right = edit(`a=${x},${rd}`)
        resolved.push(decision(label, 1))
      }
      if (label === 'UpdateUpdateColumn') conflicts.push(decision(label, 1))
      if (label === 'TwoConflictingColumns') {
        left = edit(`a=${x},b=${y},${lc}`)
        right = edit(`a=${other},b=${changed(rng, y)},${rd}`)
        conflicts.push(decision('UpdateUpdateColumn', 1), decision('UpdateUpdateColumn', 3))
      }
      if (label === 'IntegerVsReal') {
        left = edit('a=1,' + lc)
        right = edit('a=1.0,' + rd)
        conflicts.push(decision('UpdateUpdateColumn', 1))
      }
    }
  }
  const expected = policy => {
    const [win, lose] = policy === 'PreferRemote' ? [right, left] : [left, right]
    return state(setup + sideL + sideR + (bothUpdates ? lose : '') + win)
  }
  return {
    label, setup, expected, conflicts, resolved,
    local: capture(setup, left + sideL),
    remote: capture(setup, right + sideR)
  }
}

function rejection({ kind, local: [table, row], column }) {
  const code = kind === 'SchemaMismatch' ? 'SchemaMismatch' : 'MergeConflict'
  return { message: code + ' table[' + table + ']' +
    (row === null ? '' : ' change[' + row + ']') +
    (column === null ? '' : ' column[' + column + ']') }
}

function verifyBranches(api, sample) {
  const { label, setup, local, remote, expected } = sample
  const before = expected && state(setup)
  if (label === 'DisjointUpdateAutoMerged' || label === 'DistinctKeys') {
    // The two live replicas can exchange independent edits directly.
    const converged = expected('AbortOnConflict')
    for (const order of [[local, remote], [remote, local]]) {
      for (const fmt of ['t', 'p']) {
        database(setup, db => {
          for (const pair of order) apply(db, pair[fmt])
          assert.deepEqual(snapshot(db), converged)
        })
      }
    }
  }
  const after = {}
  for (const fmt of sample.formats ?? ['t', 'p']) {
    const { conflicts = [], resolved = [] } = fmt === 'p' && sample.patchReport ? sample.patchReport : sample
    for (const swap of [false, true]) {
      const [a, b] = swap ? [remote, local] : [local, remote]
      const merge = policy => api.merge(a[fmt], b[fmt], policy, fmt === 'p')
      const wanted = {
        conflicts: swap ? conflicts.map(reverseDecision) : conflicts,
        resolved: swap ? resolved.map(reverseDecision) : resolved
      }
      const check = ({ conflicts, resolved }) => assert.deepEqual({ conflicts, resolved }, wanted,
        fmt + (swap ? ' reversed' : ' forward'))
      check(merge('Analyze'))
      for (const policy of policies) {
        const run = () => merge(swap ? reversed[policy] : policy)
        // A contradictory baseline has no SQL outcome under any policy.
        if (!expected || (policy === 'AbortOnConflict' && conflicts.length)) {
          assert.throws(run, rejection(wanted.conflicts[0]))
          continue
        }
        const result = run()
        check(result)
        after[policy] ??= expected(policy)
        const rollback = fmt === 't' ? { before, inverse: api.codec(result.bytes, false).inverse } : null
        replay(setup, result.bytes, after[policy], rollback)
      }
    }
  }
}

// Independent SQLite sessions keep DELETE and INSERT visible to the group.
function concatenate(...pairs) {
  const join = fmt => Buffer.concat(pairs.map(pair => pair[fmt]))
  return { t: join('t'), p: join('p') }
}

function conflictBoundaries(check) {
  const [{ schema, setup, result, add, edit, equivalent, log }] = replacements()
  const [del, fresh] = log
  const replacement = concatenate(del, fresh)
  const side = 'CREATE TABLE side(k PRIMARY KEY);'
  const seed = 'INSERT INTO side VALUES(1);'
  const unrelated = capture(side, seed)
  check('schema', {
    local: concatenate(unrelated, capture('CREATE TABLE t(k PRIMARY KEY,v)', 'INSERT INTO t VALUES(1,2)')),
    remote: capture('CREATE TABLE T(k,v PRIMARY KEY)', 'INSERT INTO T VALUES(1,2)'),
    conflicts: [decision('SchemaMismatch', 0, [1, null], [0, null])]
  })
  // Reversing each pair also checks UpdateInsert and DeleteInsert.
  check('insert-update', { local: add, remote: edit, conflicts: [decision('InsertUpdate')] })
  check('insert-delete', { local: add, remote: del, conflicts: [decision('InsertDelete')] })
  check('replacement-delete', {
    setup, local: replacement, remote: del, conflicts: [decision('UpdateDelete')],
    expected: policy => state(policy === 'PreferRemote' ? schema : result)
  })

  // A replacement occupies two positions in the normalized table. The next
  // row has a disputed column and a convergent column at the same time.
  const extra = "INSERT INTO t VALUES(9,1,x'7f',2);"
  const change = a => update('t', 'k=9', 'a=' + a + ',b=7')
  check('after-replacement', {
    setup: setup + side + extra,
    local: concatenate(unrelated, replacement, capture(schema + extra, change(4))),
    remote: capture(schema + extra, change(5)),
    conflicts: [decision('UpdateUpdateColumn', 1, [1, 2])],
    resolved: [decision('ConvergentUpdateColumn', 3, [1, 2])],
    expected: policy => state(result + side + seed + extra + change(policy === 'PreferRemote' ? 5 : 4))
  })

  // Compare supplied T old values by storage class. The opposing branches
  // disagree on INTEGER 1 versus REAL 1.0 at a non-key or key column.
  const mismatch = column => [decision('BaselineMismatch', column)]
  const contradictory = (name, local, remote, column) =>
    check(name, { local, remote, formats: ['t'], conflicts: mismatch(column) })
  contradictory('old-value', edit, capture(setup + 'UPDATE t SET a=1.0', 'UPDATE t SET a=4'), 1)
  contradictory('old-key-updates', edit, capture(result, 'UPDATE t SET b=4'), 0)
  contradictory('old-key-deletes', del, capture(result, 'DELETE FROM t'), 0)
  contradictory('old-key-replacement', replacement, equivalent, 0)

  // For P, two replacements still supply both original composite keys.
  // Each INSERT supplies all non-key columns, including unchanged values.
  const row = (k, shard) => insert('t', [k, 1, shard, 2])
  const initial = row('0', '1'), plus = row('0.0', '1'), minus = row('-0.0', '1')
  const other = row('0', '1.0')
  const replace = (before, after) => concatenate(
    capture(schema + before, 'DELETE FROM t'), capture(schema, after))
  const local = replace(initial, plus)
  const resolved = [decision('ConvergentUpdateColumn', 1), decision('ConvergentUpdateColumn', 3)]
  const conflicts = [decision('UpdateUpdateColumn', 0)]
  check('different-zero-signs', {
    setup: schema + initial, local, remote: replace(initial, minus),
    conflicts, patchReport: { conflicts, resolved },
    expected: policy => state(schema + (policy === 'PreferRemote' ? minus : plus))
  })
  check('independent-key-columns', {
    setup: schema + initial, local, remote: replace(initial, other),
    resolved: [decision('DisjointUpdateAutoMerged')], patchReport: { resolved },
    expected: () => state(schema + row('0.0', '1.0'))
  })
  check('different-original-keys', {
    local, remote: replace(other, initial), conflicts: mismatch(2)
  })
}

export function conflict(api, cases = 330, seed = 39) {
  const stats = { cases, seed, byKind: {}, policies }
  for (let i = 0; i < cases; i++) {
    scenario('conflict', seed, cases, i + 1, () => {
      const pair = branches(i, random(seed, i))
      verifyBranches(api, pair)
      stats.byKind[pair.label] = (stats.byKind[pair.label] ?? 0) + 1
    })
  }
  stats.boundaries = []
  conflictBoundaries((label, sample) => {
    scenario('conflict', seed, cases, 'boundary/' + label, () => verifyBranches(api, sample))
    stats.boundaries.push(label)
  })
  return stats
}
