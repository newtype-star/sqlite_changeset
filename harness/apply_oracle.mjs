import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { frames } from './cross_snapshot.mjs'
import { checkAlgebra } from './apply_algebra.mjs'
import { plan, materialize, strata } from './apply_cases.mjs'
import { checkFixed } from './apply_fixed.mjs'
import { checkReducer, minimizeFailure } from './apply_shrink.mjs'
import { actionNames, checkRandom } from './apply_trace.mjs'

const empty = () => ({
  cases: 0, T: 0, P: 0, ok: 0, abort: 0, misuse: 0, composite: 0,
  filtered: 0, mixed: 0, events: 0, conflicts: {}
})

function add(stats, input, { rc, trace }) {
  stats.cases++
  stats[input.patch ? 'P' : 'T']++
  stats[{ 0: 'ok', 4: 'abort', 21: 'misuse' }[rc]]++
  if (input.rules[0].pk.length > 1) stats.composite++
  if (trace.some(e => e.selected === false)) stats.filtered++
  const actions = new Set()
  for (const { kind, action } of trace) {
    if (!kind) continue
    stats.events++
    const counter = stats.conflicts[kind] ??= { Omit: 0, Replace: 0, Abort: 0 }
    counter[action]++
    actions.add(action)
  }
  if (actions.size > 1) stats.mixed++
}

function requirements(layer, stats) {
  assert(stats.cases >= 500 && stats.T && stats.P, layer + ' T/P')
  assert(stats.ok && stats.abort && stats.misuse && stats.filtered && stats.mixed,
    layer + ' missing success, rollback, filtering or mixed policy')
  if (layer !== 'rowidNotNull') assert(stats.composite, layer + ' composite keys')
  for (const kind of ['Data', 'NotFound', 'KeyConflict', 'Constraint']) {
    if (kind === 'Constraint' && layer !== 'rowidNotNull') continue
    for (const action of actionNames)
      assert(stats.conflicts[kind]?.[action], [layer, kind, action].join(' '))
  }
}

export async function applyOracle(api, native, count, seed) {
  const fixed = await checkFixed(api, native)
  const reducer = await checkReducer(native, seed)
  const layers = Object.fromEntries(strata.map(name => [name, empty()]))
  const unique = new Set()
  const corpus = createHash('sha256')
  let successes = 0
  for (let i = 0; i < count; i++) {
    const source = plan(seed, i)
    const label = strata[source.layer]
    const input = materialize(source)
    // The identity excludes policy, filter, target, seed and stratum. Reusing
    // a baseline/log pair with different actions can never inflate the count.
    const bytes = frames([input.base, input.packet])
    const id = createHash('sha256').update(bytes).digest('hex')
    assert(!unique.has(id), 'duplicate apply case ' + i)
    unique.add(id)
    corpus.update(frames([Buffer.from(input.setup), bytes,
      Buffer.from(input.filters), Buffer.from(input.actions)]))
    let result
    try {
      result = await checkRandom(api, native, input)
    } catch (cause) {
      const replay = 'node harness/oracle.mjs apply --sqlite DIR --seed ' + seed + ' --cases ' + (i + 1)
      const reduced = await minimizeFailure(api, native, source, cause)
      throw new Error('apply case ' + i + ' ' + label + ' rerun: ' + replay +
        '\nminimized: ' + JSON.stringify(reduced), { cause })
    }
    if (!result.rc) successes++
    add(layers[label], input, result)
  }
  if (count >= 3000) for (const layer of strata) requirements(layer, layers[layer])
  const algebra = await checkAlgebra(api, native, seed)
  return { seed, cases: unique.size, corpusSha256: corpus.digest('hex'), successes,
    rollbacks: count - successes, layers, fixed, reducer, algebra }
}
