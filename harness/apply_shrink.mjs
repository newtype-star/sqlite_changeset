// Minimize a failing *plan*, never unvalidated bytes sent to the C API.
// Preserve the rowid equivalence domain and rebuild every candidate using
// native Session recordings. A candidate must reproduce the same assertion.
import assert from 'node:assert/strict'
import { materialize, plan } from './apply_cases.mjs'
import { checkRandom, reference } from './apply_trace.mjs'

const without = (items, i) => items.filter((_, j) => i !== j)

function* reductions(p) {
  for (const t of p.tables) {
    if (t.name !== 't') {
      const q = structuredClone(p)
      q.tables = q.tables.filter(x => x.name !== t.name)
      q.changes = q.changes.filter(c => c.name.toLowerCase() !== t.name)
      for (const c of q.changes) if (c.empty === t.name) delete c.empty
      yield q
    }
    const ofTable = q => q.tables.find(x => x.name === t.name)
    for (let r = 0; r < t.rows.length; r++) {
      const q = structuredClone(p)
      ofTable(q).rows.splice(r, 1)
      yield q
    }
    for (let col = 0; col < t.collations.length; col++) {
      if (t.pk.includes(col)) continue
      const q = structuredClone(p)
      const target = ofTable(q)
      const edits = q.changes.filter(c => c.name.toLowerCase() === t.name)
      const shift = i => i > col ? i - 1 : i
      if (!t.notNull.includes(col) && !edits.some(c => c.mismatch === col)) {
        target.pk = target.pk.map(shift)
        target.notNull = target.notNull.map(shift)
        target.collations.splice(col, 1)
        target.rows = target.rows.map(r => without(r, col))
        for (const c of edits) {
          if (c.before) c.before = without(c.before, col)
          if (c.after) c.after = without(c.after, col)
          if (c.mismatch !== undefined) c.mismatch = shift(c.mismatch)
          if (c.fault !== undefined) c.fault = shift(c.fault)
        }
        yield q
      }
      // Replace equal literals together, so a later old-value assertion
      // can still match the candidate's initial or intermediate row.
      const rows = plan => [...ofTable(plan).rows, ...plan.changes
        .filter(c => c.name.toLowerCase() === t.name)
        .flatMap(c => [c.before, c.after]).filter(Boolean)]
      for (const literal of new Set(rows(p).map(r => r[col]))) {
        if (literal === '0' || literal === 'NULL') continue
        const smaller = structuredClone(p)
        for (const row of rows(smaller)) if (row[col] === literal) row[col] = '0'
        yield smaller
      }
    }
  }
  for (let i = 0; i < p.changes.length; i++) {
    const q = structuredClone(p)
    q.changes.splice(i, 1)
    yield q
    // An event and the command it consumed may have to disappear together:
    // removing either alone can shift a later REPLACE onto NOTFOUND.
    for (let j = 0; j < p.actions.length; j++)
      yield { ...q, actions: without(p.actions, j) }
    if (p.changes[i].empty) {
      const q = structuredClone(p)
      delete q.changes[i].empty
      yield q
    }
  }
  for (const key of ['filters', 'actions']) {
    for (let i = 0; i < p[key].length; i++) {
      yield { ...p, [key]: without(p[key], i) }
      if (p[key][i]) yield { ...p, [key]: p[key].with(i, key === 'filters' ? false : 0) }
    }
  }
}

function valid(p) {
  if (!p.changes.length) return false
  for (const change of p.changes) {
    const { before, after, fault } = change
    if (before && after && before.every((v, i) => v === after[i])) return false
    if (fault === undefined) continue
    if (change !== p.changes.at(-1)) return false
    const t = p.tables.find(x => x.name === change.name.toLowerCase())
    if (before && !t.rows.some(row => row.every((v, i) => v === before[i]))) return false
    // Removing a segment can also change the retry iterator spelling.
    const segment = p.changes.findLastIndex(c => c.name.toLowerCase() !== t.name) + 1
    if (change.name !== p.changes[segment].name) return false
  }
  return true
}

async function minimize(original, predicate) {
  let reduced = original, probes = 0
  for (;;) {
    let next
    for (const candidate of reductions(reduced)) {
      if (!valid(candidate)) continue
      probes++
      let input
      try {
        input = materialize(candidate)
      } catch {
        // A plan that cannot be recorded is not a reproducer.
        continue
      }
      if (await predicate(input)) {
        next = candidate
        break
      }
    }
    if (!next) return { reduced, probes }
    reduced = next
  }
}

function signature(err) {
  const where = err.stack?.match(/apply_trace\.mjs:\d+/)?.[0]
  const why = err.message.split('\n')[0].replace(/ at byte \d+$/, '')
  return [err.code, where, why].join(' ')
}

export async function minimizeFailure(api, native, original, cause) {
  const same = signature(cause)
  const { reduced, probes } = await minimize(original, async input => {
    try {
      await checkRandom(api, native, input)
      return false
    } catch (e) {
      return signature(e) === same
    }
  })
  const { setup, packet, filters, actions, rules, patch } = materialize(reduced)
  return { probes, setup, packet: packet.toString('hex'), patch, rules, filters, actions }
}

export async function checkReducer(native, seed) {
  // Replay a real key collision as the witness, with no injected library bugs.
  const original = plan(seed, 96)
  const witness = async input => (await reference(native, input)).events.some(e =>
    e.kind === 'KeyConflict' && e.action === 'Replace')
  assert(await witness(materialize(original)))
  const { reduced, probes } = await minimize(original, witness)
  assert(await witness(materialize(reduced)))
  assert(reduced.changes.length < original.changes.length)
  return { probes, before: original.changes.length, after: reduced.changes.length,
    tables: reduced.tables.length, columns: reduced.tables[0].collations.length, actions: reduced.actions.length }
}
