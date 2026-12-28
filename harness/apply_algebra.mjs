// Reapply MoonBit-generated packets in C, starting from independent SQL
// images. No replay of a from_base packet onto an already edited replica.
import assert from 'node:assert/strict'
import { snapshotCommand } from './cross_snapshot.mjs'
import { database, hex, random, sameBytes, transaction } from './sqlite.mjs'
import { image, setup, strata, table } from './apply_cases.mjs'
import { reference } from './apply_trace.mjs'

function state(tables) {
  return { setup: setup(tables), base: image(tables), rules: tables }
}

function fork(layer, i, seed) {
  const rng = random(seed, i * strata.length + layer)
  const suffix = hex(rng, 4)
  const decision = 1 + i % 3
  const [key, alt] = [
    ['1', '1.0'], ["'Alpha'", "'ALPHA'"], ["'alpha'", "'alpha  '"],
    ["'-a-lpha-'", "'alpha'"], ['-0.0', '0.0'], ['1', '1']
  ][layer]
  const text = layer >= 1 && layer <= 3
  const tail = "x'" + suffix + "'"
  const value = ['-0.0', "CAST(x'ff0061' AS TEXT)", 'NULL', "x''", '9007199254740993', '1e999'][i]
  const old = "'base" + suffix + "'"
  const first = [key, old, value, tail]
  const second = [text ? "'beta'" : '2', "'remove'", '0', tail]
  const third = [text ? "'gamma'" : '3', "'insert'", '9223372036854775807', tail]
  const make = (rows, swapped) => state([
    table('t', 4, rows, { rule: layer < 4 ? layer : 0, notNull: [1],
      pk: layer === 5 ? [0] : [3, 0], integerPk: layer === 5, withoutRowid: layer !== 5 }),
    table('u', 2, [[swapped ? '1.0' : '1', "x''"]], { pk: [1, 0], withoutRowid: true }),
    table('z', 2, [])
  ])
  const b = make([first, second], false)
  const l = make([[alt, "'left'", value, tail], second, third], true)
  const r = make([[key, "'right'", "x'cafebabe'", tail]], false)
  const chosen = ["'left'", "'right'", old][decision - 1]
  const m = make([[alt, chosen, "x'cafebabe'", tail], third], true)
  const c = i % 2 ? make([first.with(2, "'later'"), second], false) : b
  return { b, l, r, m, c, decision }
}

// An actual Session can emit a positive-zero locator for an update of a
// negative-zero key. Its following DELETE and INSERT have identical locators
// but the three transactions together still change the stored sign.
async function signedZeroGroup(api, native) {
  const start = state([table('t', 2, [['-0.0', "'A'"]])])
  const end = state([table('t', 2, [['0.0', "'C'"]])])
  const packets = database(start.setup, db => [
    transaction(db, "UPDATE t SET c0=+0.0, c1='B'").p,
    transaction(db, 'DELETE FROM t').p,
    transaction(db, "INSERT INTO t VALUES(+0.0, 'C')").p
  ])
  const group = snapshotCommand(api, { op: 9, ...start, patch: true, packets })
  assert(group.ok)
  assert.equal(group.counts.outputChanges, 2)
  for (const packet of [Buffer.concat(packets), group.bytes]) {
    const c = await reference(native, { setup: start.setup, packet })
    assert.equal(c.rc, 0)
    sameBytes(c.before, start.base, 'negative zero before P replay')
    sameBytes(c.state, end.base, 'positive zero after P replay')
  }
}

export async function checkAlgebra(api, native, seed) {
  await signedZeroGroup(api, native)
  let forks = 0, applications = 0
  for (let layer = 0; layer < strata.length; layer++) {
    for (let i = 0; i < 6; i++) {
      const { b, l, r, m, c, decision } = fork(layer, i, seed)
      forks++
      for (const patch of [false, true]) {
        const label = [strata[layer], i, patch ? 'P' : 'T'].join('/')
        function run(op, start, packets, extra = {}) {
          const result = snapshotCommand(api, { op, ...start, patch, packets, ...extra })
          assert(result.ok, label + ' command ' + op + ' ' + JSON.stringify(result.error))
          return result
        }
        async function verify(start, packet, end, action) {
          const c = await reference(native, { setup: start.setup, packet })
          const what = label + ' ' + action
          sameBytes(c.before, start.base, what + ' SQL start')
          assert.equal(c.rc, 0, what + ' apply_v2')
          assert.deepEqual(c.events.filter(e => e.type === 'C'), [], what + ' conflicts')
          sameBytes(c.state, end.base, what + ' SQL end')
          applications++
          return packet
        }
        const diff = (start, end, name) =>
          verify(start, run(8, start, [end.base]).bytes, end, name)
        const left = await diff(b, l, 'B->L')
        const right = await diff(b, r, 'B->R')
        const next = await diff(l, c, 'L->C')
        await verify(b, run(9, b, [left, next]).bytes, c, 'group B->C')
        if (!patch) await verify(l, run(9, b, [left], { invert: true }).bytes, b, 'invert L->B')
        const result = run(10, b, [left, right], { decisions: [decision] })
        assert.equal(result.pending, 0, label)
        assert.equal(result.hasOutput, true, label)
        assert.equal(result.report.conflicts.length, 1, label)
        sameBytes(result.localState, l.base, label + ' L')
        sameBytes(result.remoteState, r.base, label + ' R')
        sameBytes(result.state, m.base, label + ' preview')
        await verify(b, result.bytes, m, 'from_base')
        await diff(l, m, 'fix L->M')
        await diff(r, m, 'fix R->M')
      }
    }
  }
  return { forks, applications, signedZeroApplications: 2 }
}
