import assert from 'node:assert/strict'
import { snapshotCommand } from './cross_snapshot.mjs'
import { sameBytes } from './sqlite.mjs'

const reasons = [null, 'Data', 'NotFound', 'KeyConflict', 'Constraint']
export const actionNames = ['Omit', 'Replace', 'Abort']
const operations = { 9: 'Delete', 18: 'Insert', 23: 'Update' }
const opName = (op, patch) => patch && op !== 'Insert' ? 'Patch' + op : op

// C uses three event types. F and C are apply_v2 callbacks, W records actual
// pre-update writes, including those later undone by the SQLite savepoint.
export async function reference(native, { setup, packet, filters = [], actions = [] }) {
  const bytes = await native('apply', [
    Buffer.from(setup), packet, Buffer.from(filters), Buffer.from(actions)
  ])
  let at = 0
  function integer() { const n = bytes.readUInt32BE(at); at += 4; return n }
  function field() {
    const n = integer()
    assert(n <= bytes.length - at, 'short apply result')
    at += n
    return bytes.subarray(at - n, at)
  }
  const rc = integer(), before = field(), state = field(), events = []
  while (at < bytes.length) {
    const type = String.fromCharCode(bytes[at++])
    const name = field().toString()
    if (type === 'F') events.push({ type, name, selected: Boolean(bytes[at++]) })
    else {
      const op = operations[bytes[at++]]
      assert(op, 'unknown SQLite operation')
      if (type === 'W') events.push({ type, name, op })
      else {
        assert.equal(type, 'C')
        const indirect = Boolean(bytes[at++]), kind = reasons[bytes[at++]]
        const action = actionNames[bytes[at++]], current = field()
        assert(kind && action, 'unknown conflict/action')
        events.push({ type, name, op, indirect, kind, action, current: current.length ? current : null })
      }
    }
  }
  assert.equal(at, bytes.length)
  if (rc !== 0) sameBytes(state, before, 'C rollback')
  return { rc, before, state, events }
}

export function replay(api, { base, rules, patch, packet, filters, actions }) {
  return snapshotCommand(api, { op: 7, base, rules, patch, packets: [packet], filters, actions })
}

// Derive counts and coordinates from the input and native events. A forced
// INSERT contributes one logical insert despite its two physical writes.
// Stop at the same operation as SQLite, including the rolled-back prefix.
export function interpret(input, c) {
  sameBytes(c.before, input.base, 'base image')
  const counts = { inserts: 0, updates: 0, deletes: 0, omitted: 0,
    filtered: 0, replaced: 0, conflicts: 0 }
  const trace = []
  let at = 0, filters = 0, selected = true, last = '', error = null
  function take(type, name) {
    const event = c.events[at++]
    assert.equal(event?.type, type, 'native event sequence')
    assert.equal(event.name, name, 'native event table')
    return event
  }
  for (const { name, op, packet, table, row, mismatch, fault } of input.steps) {
    const key = name.toLowerCase()
    if (key !== last) {
      last = key
      selected = input.filters[filters++] ?? true
      assert.equal(take('F', name).selected, selected, 'filter decision')
      trace.push({ filter: Buffer.from(name).toString('hex'), selected })
    }
    if (!selected) {
      counts.filtered++
      continue
    }
    // 3.53.4 sessionRetryConstraints step (2) probes a DELETE/INSERT
    // under SAVEPOINT update_op, then rolls it back before the callback.
    if (fault !== undefined) {
      if (op === 'Update') assert.equal(take('W', key).op, 'Delete', 'retry probe')
      assert.equal(c.events[at]?.kind, 'Constraint', 'terminal NOT NULL')
    }
    if (c.events[at]?.type === 'C') {
      const event = take('C', name)
      assert.equal(event.op, op, 'conflict operation')
      assert.equal(event.indirect, false, 'unexpected indirect record')
      const { kind, action, current } = event
      assert.equal(action, actionNames[input.actions[counts.conflicts] ?? 2], 'callback action')
      const column = kind === 'Data' ? mismatch : kind === 'Constraint' ? fault : null
      assert.notEqual(column, undefined, 'unplanned DATA')
      trace.push({ kind, table, row, column, op: opName(op, input.patch), action, incoming: packet, current })
      counts.conflicts++
      if (action === 'Omit') {
        counts.omitted++
        continue
      }
      if (action === 'Abort' || kind === 'NotFound' || kind === 'Constraint') {
        error = { kind: action === 'Abort' ? 'Aborted' : 'InvalidAction', reason: kind, table, row,
          column: action === 'Abort' ? column : null }
        break
      }
      counts.replaced++
      if (kind === 'KeyConflict') assert.equal(take('W', key).op, 'Delete', 'replacement DELETE')
    }
    assert.equal(take('W', key).op, op, 'applied operation')
    counts[op.toLowerCase() + 's']++
  }
  assert.equal(at, c.events.length, 'unconsumed SQLite events')
  assert.equal(c.rc, error ? error.kind === 'Aborted' ? 4 : 21 : 0, 'SQLite return code')
  if (!error) {
    const { inserts, updates, deletes, omitted, filtered } = counts
    assert.equal(inserts + updates + deletes + omitted + filtered, input.steps.length, 'operation accounting')
  }
  return { counts: error ? null : counts, error, trace }
}

export async function checkRandom(api, native, input) {
  const c = await reference(native, input)
  const expected = interpret(input, c)
  const mb = replay(api, input)
  assert.equal(mb.ok, !expected.error, 'status')
  if (expected.error) {
    for (const [key, value] of Object.entries(expected.error))
      assert.equal(mb.error[key], value, 'error ' + key)
  }
  assert.deepEqual(mb.trace, expected.trace, 'filter and conflict trace')
  assert.deepEqual(mb.counts, expected.counts, 'logical operation counts')
  sameBytes(mb.state, c.state, 'typed final image')
  return { rc: c.rc, trace: mb.trace, counts: mb.counts }
}
