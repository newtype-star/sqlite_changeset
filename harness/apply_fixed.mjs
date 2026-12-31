// The known boundary cases never enter the randomized equivalence count.
// Both sides have explicit expected outcomes, even when their states match.
import assert from 'node:assert/strict'
import { capture, sameBytes } from './sqlite.mjs'
import { image, materialize, setup, step, table } from './apply_cases.mjs'
import { actionNames, reference, replay } from './apply_trace.mjs'
import { snapshotCommand } from './cross_snapshot.mjs'

const omit = 0, replace = 1, abort = 2
const literal = hex => Buffer.from(hex, 'hex')
const expected = (status, conflicts = [], rows, column) => ({ status, conflicts, rows, column })

function vector(label, target, packet, actions, c, mb, options = {}) {
  const tables = [target]
  return {
    label, target, c, mb,
    input: { base: image(tables), rules: tables, setup: setup(tables),
      packet, actions, patch: packet[0] === 80, filters: [options.selected ?? true] },
    filter: options.filter ?? 't', current: options.current ?? {},
    normalize: options.normalize, strict: options.strict
  }
}

function packet(t, patch, ...changes) {
  return materialize({ tables: [t], patch, changes }).packet
}

export function* vectors() {
  const a = ['1', "'A'"]
  const rowid = table('t', 2, [a], { integerPk: true, notNull: [1] })
  const violate = step(rowid, null, ['3', 'NULL'])
  const absent = step(rowid, ['99', "'Z'"], null)
  const duplicate = step(rowid, null, ['1', 'NULL'])
  const stale = step(rowid, ['1', "'X'"], ['1', 'NULL'])
  const ordinary = table('t', 2, [a])
  const fresh = table('t', 2, [])
  const put = step(fresh, null, a)
  const gone = table('gone', 2, [])
  const mismatch = expected('Invalid:SchemaMismatch')
  for (const patch of [false, true]) {
    const suffix = patch ? ' P' : ' T'
    yield vector('deferred NOT NULL' + suffix, rowid, packet(rowid, patch, violate, absent),
      [omit, omit], expected(0, ['NotFound', 'Constraint']), expected('OK', ['Constraint', 'NotFound']))
    for (const action of [omit, replace, abort]) {
      const kinds = ['KeyConflict', 'Constraint']
      yield vector('nested INSERT ' + actionNames[action] + suffix,
        rowid, packet(rowid, patch, duplicate), [replace, action],
        expected([0, 21, 4][action], kinds, action === omit ? [] : undefined),
        expected(['OK', 'InvalidAction:Constraint', 'Aborted:Constraint'][action], kinds))
    }
    yield vector('numeric TEXT locator' + suffix, rowid,
      packet(rowid, patch, step(rowid, ["'1'", "'A'"], null)), [omit],
      expected(0, [], []), expected('OK', ['NotFound']))
    for (const key of ["x'31'", "'abc'", '1.25']) {
      yield vector('unrepresentable rowid locator ' + key + suffix, rowid,
        packet(rowid, patch, step(rowid, [key, "'A'"], null)), [omit],
        expected(0, ['NotFound']), expected('OK', ['NotFound']))
    }
    const minimum = { ...rowid, rows: [['-9223372036854775808', "'A'"]] }
    yield vector('real minimum rowid locator' + suffix, minimum,
      packet(rowid, patch, step(rowid, ['-9223372036854775808.0', "'A'"], null)), [omit],
      expected(0, ['NotFound']), expected('OK', ['NotFound']))
    yield vector('rowid coercion into existing key' + suffix, rowid,
      packet(rowid, patch, step(rowid, null, ["'1'", "'B'"])), [omit],
      expected(0, ['KeyConflict']), expected('UnsupportedNumber', [], undefined, 0))
    const emptyRowid = { ...rowid, rows: [] }
    yield vector('numeric TEXT insertion' + suffix, emptyRowid,
      packet(rowid, patch, step(rowid, null, ["'1'", "'A'"])), [],
      expected(0, [], [a]), expected('UnsupportedNumber', [], undefined, 0))
    for (const key of ["x'31'", '1.25', '-9223372036854775808.0', '1e999']) {
      yield vector('rowid insertion ' + key + suffix, emptyRowid,
        packet(rowid, patch, step(rowid, null, [key, "'A'"])), [],
        expected(20), expected('UnsupportedNumber', [], undefined, 0))
    }
    const tag = patch ? '50' : '54'
    const nanValue = literal(tag + '02010074001200010000000000000002027ff8000000000001')
    yield vector('NaN value' + suffix, ordinary, nanValue, [],
      expected(0, [], [a, ['2', 'NULL']]), expected('UnsupportedNumber', [], undefined, 1))
    yield vector('NaN rowid' + suffix, rowid,
      literal(tag + '02010074001200027ff8000000000001030142'), [],
      expected(0, [], [a, ['2', "'B'"]]), expected('UnsupportedNumber', [], undefined, 0))
    const keyOnly = literal(tag + '0201007400170001000000000000000100' +
      (patch ? '' : '01000000000000000200'))
    yield vector('key-only UPDATE' + suffix, ordinary, keyOnly, [],
      expected(patch ? 11 : 1), expected('KeyOnlyUpdate'))
    yield vector('skip key-only UPDATE and NaN' + suffix, ordinary, Buffer.concat([keyOnly, nanValue]),
      [], expected(0), expected('OK'), { selected: false })
    yield vector('absent table' + suffix, fresh, packet(gone, patch, step(gone, null, a)),
      [], expected(0), mismatch, { filter: 'gone' })
    const wider = table('t', 3, [], { extra: " DEFAULT 'pad'" })
    yield vector('narrow target' + suffix, fresh, packet(wider, patch,
      step(wider, null, [...a, "'extra'"])), [], expected(0), mismatch)
    yield vector('wider target' + suffix, wider, packet(fresh, patch, put), [],
      expected(0, [], [[...a, "'pad'"]]), mismatch)
    yield vector('incompatible primary key' + suffix, table('t', 2, [], { pk: [1] }),
      packet(fresh, patch, put), [], expected(0), mismatch)
    const large = ['1', 'zeroblob(131071)']
    yield vector('multi-chunk pipe frame' + suffix, fresh, packet(fresh, patch, step(fresh, null, large)),
      [], expected(0, [], [large]), expected('OK', [], [large]))
  }

  yield vector('NaN old value', table('t', 2, [['1', 'NULL']]),
    literal('5402010074000900010000000000000001027ff8000000000001'), [],
    expected(0, [], []), expected('UnsupportedNumber', [], undefined, 1))
  const assigned = [['1', "'B'"]]
  yield vector('ignore explicit NaN new key', ordinary,
    literal('5402010074001700010000000000000001030141027ff8000000000001030142'), [],
    expected(0, [], assigned), expected('OK', [], assigned))
  const nul = table('t', 2, [['1', "CAST(x'410078' AS TEXT)"]], { rule: 1 })
  for (const [hex, conflicts] of [['610079', []], ['6100797a', ['Data']]]) {
    yield vector('NOCASE old value ' + hex, nul, packet(nul, false,
      step(nul, ['1', "CAST(x'" + hex + "' AS TEXT)"], null)), [omit],
      expected(0, conflicts, conflicts.length ? undefined : []),
      expected('OK', conflicts, conflicts.length ? undefined : []))
  }

  // A stale UPDATE is retried in three phases by SQLite. Snapshot reports
  // DATA once and immediately tests the proposed replacement for NOT NULL.
  for (const action of [omit, replace, abort]) {
    const name = 'nested UPDATE ' + actionNames[action]
    yield vector(name, rowid, packet(rowid, false, stale), [replace, action],
      expected([0, 4, 4][action], action === replace ? ['Data', 'Data', 'Data'] : ['Data', 'Data']),
      expected(['OK', 'InvalidAction:Constraint', 'Aborted:Constraint'][action], ['Data', 'Constraint']))
  }
  yield vector('nested UPDATE exhaust retries', rowid, packet(rowid, false, stale),
    [replace, replace, replace, omit], expected(0, ['Data', 'Data', 'Data', 'Constraint']),
    expected('InvalidAction:Constraint', ['Data', 'Constraint']))

  const before = ["'abc'", "'A'", "'W'"]
  const after = ["'ABC'", "'B'", "'W'"]
  const t = table('t', 3, [before], { rule: 1 })
  const log = capture("CREATE TABLE t(k TEXT COLLATE NOCASE PRIMARY KEY, v COLLATE NOCASE, w);" +
    "INSERT INTO t VALUES('abc','A','W');", "UPDATE t SET k='ABC',v='B'")
  const spelling = capture(setup([t]), "UPDATE t SET c0='ABC'")
  sameBytes(log.t, literal('54030100007400120003034142430301420301571700030361626303014100030341424303014200'),
    'NOCASE T recording')
  sameBytes(log.p, literal('50030100007400120003034142430301420301571700030341424303014200'),
    'NOCASE P recording')
  for (const format of ['t', 'p']) {
    const name = 'NOCASE Session ' + format
    const conflict = ['KeyConflict']
    yield vector(name + ' spelling only', t, spelling[format], [omit],
      expected(format === 't' ? 1 : 11, conflict), expected('KeyOnlyUpdate', conflict))
    yield vector(name + ' omit', t, log[format], [omit],
      expected(0, conflict, [before.with(1, "'B'")]), expected('OK', conflict, [before.with(1, "'B'")]))
    yield vector(name + ' abort', t, log[format], [abort],
      expected(4, conflict), expected('Aborted:KeyConflict', conflict))
    for (const action of format === 't' ? [omit, replace] : [omit]) {
      const kinds = format === 't' ? ['KeyConflict', 'Data'] : conflict
      yield vector(name + ' replace/' + actionNames[action], t, log[format], [replace, action],
        expected(0, kinds, [after]), expected('OK', kinds, [after]),
        { current: { 1: after }, normalize: action === omit })
    }
  }
  const zero = table('t', 2, [['-0.0', "'A'"]])
  const sign = capture(setup([zero]), "UPDATE t SET c0=0.0,c1='B'")
  sameBytes(sign.p, literal('5002010074001700020000000000000000030142'), 'signed zero P locator')
  for (const f of ['t', 'p']) {
    const retained = [['-0.0', "'B'"]]
    yield vector('signed zero Session ' + f, zero, sign[f], [],
      expected(0, [], retained), expected('OK', [], retained), { strict: true })
  }
  const explicit = literal('5403010000740017000100000000000000010301410001000000000000000203014200')
  const pair = [[...a, "'W'"], ['2', "'Z'", "'Q'"]]
  const changed = [pair[0].with(1, "'B'"), pair[1]]
  yield vector('ignore new key with non-key UPDATE', table('t', 3, pair), explicit,
    [], expected(0, [], changed), expected('OK', [], changed), { strict: true })
}

function checkState(test, actual, prediction, events, which) {
  const label = test.label + ' ' + which
  const filters = events.filter(e => 'filter' in e)
  assert.deepEqual(filters, [{ filter: Buffer.from(test.filter).toString('hex'),
    selected: test.input.filters[0] }], label + ' filters')
  const conflicts = events.filter(e => 'kind' in e)
  assert.deepEqual(conflicts.map(e => e.kind), prediction.conflicts, label + ' conflicts')
  conflicts.forEach((event, i) => {
    assert.equal(event.action, actionNames[test.input.actions[i] ?? abort], label + ' action')
    if (['Data', 'KeyConflict'].includes(event.kind)) {
      const row = test.current[i] ?? test.target.rows[0]
      sameBytes(event.current, image([{ ...test.target, rows: [row] }]), label + ' current')
    } else assert.equal(event.current, null, label + ' current')
  })
  const expectedImage = prediction.rows ? image([{ ...test.target, rows: prediction.rows }]) : test.input.base
  sameBytes(actual, expectedImage, label + ' state')
}

// A single Session can record two competing writes to a NOCASE key. Verify
// the precise rejection, then normalize the chosen end state as DELETE ->
// INSERT. Signed-zero P locators and ordinary explicit T keys need no repair.
async function checkBranch(api, native, test, state) {
  const { base, packet: log, rules, patch } = test.input
  const run = (op, packets) => snapshotCommand(api, { op, base, rules, patch, packets, invert: op === 9 })
  let clean = log
  if (test.normalize) {
    const { error } = run(10, [log, Buffer.alloc(0)])
    assert.equal(error.kind, 'OnBranch')
    assert.equal(error.remote, false)
    assert.equal(error.cause.kind, 'Aborted')
    assert.equal(error.cause.reason, 'KeyConflict')
    const t = test.target
    clean = run(8, [state]).bytes
    const pair = packet(t, patch, step(t, t.rows[0], null),
      { ...step(t, null, test.mb.rows[0]), join: true })
    sameBytes(clean, pair, 'canonical NOCASE replacement')
  }
  const merged = run(10, [clean, Buffer.alloc(0)])
  assert(merged.ok && merged.hasOutput)
  sameBytes(merged.state, state, test.label + ' strict branch')
  const applied = await reference(native, { setup: test.input.setup, packet: merged.bytes })
  assert.equal(applied.rc, 0)
  sameBytes(applied.state, state, test.label + ' normalized replay')
  if (!patch) {
    const undo = run(9, [clean])
    assert(undo.ok)
    const sql = setup([{ ...test.target, rows: test.mb.rows }])
    const restored = await reference(native, { setup: sql, packet: undo.bytes })
    assert.equal(restored.rc, 0)
    sameBytes(restored.state, base, test.label + ' strict inverse')
  }
}

export async function checkFixed(api, native) {
  const labels = []
  for (const test of vectors()) {
    const c = await reference(native, test.input)
    assert.equal(c.rc, test.c.status, test.label + ' C result')
    sameBytes(c.before, test.input.base, test.label + ' start')
    const events = c.events.map(e => e.type === 'F' ?
      { filter: Buffer.from(e.name).toString('hex'), selected: e.selected } : e)
    checkState(test, c.state, test.c, events, 'C')
    const result = replay(api, test.input)
    const err = result.error
    const status = !err ? 'OK' : [err.kind, err.reason ?? err.code].filter(Boolean).join(':')
    assert.equal(status, test.mb.status, test.label + ' MoonBit result')
    if (test.mb.column !== undefined) assert.equal(err.column, test.mb.column, test.label)
    checkState(test, result.state, test.mb, result.trace, 'MoonBit')
    if (test.normalize || test.strict) await checkBranch(api, native, test, result.state)
    labels.push(test.label)
  }
  assert.equal(new Set(labels).size, labels.length)
  return labels
}
