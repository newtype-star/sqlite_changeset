import assert from 'node:assert/strict'
import { capture, random } from './sqlite.mjs'
import { fixtures } from './scenarios.mjs'

const hex = s => new Uint8Array(Buffer.from(s, 'hex'))
const asHex = bytes => Buffer.from(bytes).toString('hex')
const bytewise = new Uint8Array()
const base = [16 * 1024 * 1024, 2000, 1000000, 4096]
const update = hex('540301000074001700010000000000000001030141000003014200')
export const fixedErrors = [
  ['42', 'InvalidHeader', 0],
  ['5488' + '80'.repeat(3), 'VarintOverflow', 1],
  ['5481', 'UnexpectedEof', 2],
  ['5400', 'InvalidColumns', 1],
  ['540100', 'InvalidPrimaryKey', 2],
  ['5401016100ff', 'InvalidOperation', 5],
  ['54010161001202', 'InvalidIndirect', 6],
  ['54010161001200ff', 'InvalidTag', 7],
  ['5401016100120005', 'InvalidKey', 7],
  ['540201007400120003014100', 'InvalidField', 11],
  ['5402010074001700030141000000', 'InvalidUpdate', 6],
  ['540101740050', 'FormatMismatch', 5],
  ['540101740012000487ffffff7f', 'UnexpectedEof', 13],
  ['548001017400', 'NonCanonicalVarint', 1, true],
  ['5401017400', 'EmptyGroup', 5, true],
  ['540101eda08000', 'InvalidName', 3, true]
]

function run(api, bytes, { sizes = bytewise, strict = false, limits = base } = {}) {
  return JSON.parse(api.lib.probe(bytes, sizes, strict, ...limits))
}

function pattern(rng) {
  return Uint8Array.from({ length: 1 + rng(251) }, () => rng(256))
}

export function stream(api, cases = 256, seed = 39) {
  const sources = [...fixtures(), update, hex('5004020001007100090003016b010000000000000002'),
    hex('54808080808080808001017400120003800178'), hex('54020101001200030161030162')]
  let fixedBytes = 0
  let randomBytes = 0
  for (const input of sources) {
    const result = run(api, input)
    assert(result.ok, JSON.stringify(result))
    assert.equal(result.size, input.length)
    fixedBytes += input.length
  }
  for (const [bytes, code, offset, strict] of fixedErrors) {
    const result = run(api, hex(bytes), { strict })
    assert.equal(result.code, code)
    assert.equal(result.offset, offset)
  }
  // Fresh SQLite sessions, variable numbers of rows, both sides of each
  // length transition, NUL-bearing text and at least one multi-MiB field.
  for (let i = 0; i < cases; i++) {
    const rng = random(seed, i)
    const n = i === 0 ? 2097152 : 16380 + rng(65536)
    const rows = 1 + rng(7)
    const sql = Array.from({ length: rows }, (_, j) =>
      'INSERT INTO "印" VALUES(' + (1 + i * 8 + j) + ',zeroblob(' + (j ? rng(512) : n) +
      '),CAST(zeroblob(' + (j ? rng(256) : 127 + rng(3)) + ') AS TEXT));').join('')
    const pair = capture('CREATE TABLE "印"(k PRIMARY KEY,a,b)', sql)
    const input = i % 2 ? pair.p : pair.t
    const sizes = pattern(rng)
    const result = run(api, input, { sizes })
    assert.equal(result.changes, rows)
    assert.equal(result.events, rows + 2)
    const truncated = run(api, input.subarray(0, input.length - 1), { sizes })
    assert.equal(truncated.code, 'UnexpectedEof')
    assert.equal(truncated.offset, input.length - 1)
    randomBytes += input.length
  }
  return { seed, bytewise: sources.length, fixedBytes, knownFaults: fixedErrors.length, random: cases, truncated: cases, randomBytes }
}

// Zeller-style complement reduction: increase granularity after a failed pass,
// then revisit smaller partitions after every successful deletion. Neither
// source nor predicate is modified. Exported for application-specific failures.
export function ddmin(source, reproduces) {
  let current = Uint8Array.from(source)
  let probes = 0
  function test(candidate) {
    probes++
    return reproduces(candidate)
  }
  assert(test(current), 'input does not reproduce the requested failure')
  if (test(new Uint8Array())) return { bytes: new Uint8Array(), probes }
  let granularity = 2
  while (current.length >= 2) {
    const span = Math.ceil(current.length / granularity)
    let reduced = false
    for (let at = 0; at < current.length; at += span) {
      const end = Math.min(current.length, at + span)
      const candidate = new Uint8Array(current.length - end + at)
      candidate.set(current.subarray(0, at))
      candidate.set(current.subarray(end), at)
      if (!test(candidate)) continue
      current = candidate
      granularity = Math.max(2, granularity - 1)
      reduced = true
      break
    }
    if (reduced) continue
    if (granularity >= current.length) break
    granularity = Math.min(current.length, granularity * 2)
  }
  return { bytes: current, probes }
}

export function shrink(api, { hex: raw, error, strict } = {}) {
  const input = raw === undefined
    ? Uint8Array.from([...update, ...update, 0x12, 0, 0xff, ...update])
    : parseHex(raw)
  const options = { strict, sizes: Uint8Array.of(63, 8, 0, 127) }
  const diagnosis = bytes => run(api, bytes, options).code
  const wanted = error || diagnosis(input)
  assert(wanted, 'expected a rejected packet or an explicit --error')
  const predicate = bytes => diagnosis(bytes) === wanted
  const { bytes, probes } = ddmin(input, predicate)
  assert(predicate(bytes))
  for (let i = 0; i < bytes.length; i++) {
    assert(!predicate(bytes.filter((_, j) => i !== j)), 'not deletion-minimal')
  }
  if (raw === undefined) {
    assert.equal(wanted, 'InvalidTag')
    assert(bytes.length < input.length)
  }
  return { error: wanted, input: input.length, output: bytes.length, hex: asHex(bytes), probes, oneMinimal: true }
}

function parseHex(value) {
  const clean = value.replace(/\s/g, '').replace(/^0x/i, '')
  assert(/^(?:[0-9a-f]{2})*$/i.test(clean), 'invalid hex')
  return hex(clean)
}

export function fuzz(api, cases = 10000, seed = 39) {
  const corpus = [...fixtures().filter(p => p.length < 8192), update,
    ...fixedErrors.map(([s]) => hex(s))]
  const prefixesByMode = { compatible: 0, strict: 0 }
  const stats = { cases, seed, prefixes: 0, prefixesByMode, accepted: 0, rejected: 0, byCode: {} }
  function check(bytes, options, index) {
    let outcome
    try {
      outcome = run(api, bytes, options)
    } catch (e) {
      // Reduce only an actual disagreement, never a merely valid prefix.
      const { bytes: smallest } = ddmin(bytes, candidate => {
        try { run(api, candidate, options); return false }
        catch (again) { return again.message === e.message }
      })
      throw new Error('fuzz seed=' + seed + ' case=' + index + ' minimal=' + asHex(smallest), { cause: e })
    }
    if (outcome.ok) stats.accepted++
    else {
      stats.rejected++
      const code = outcome.code.split('(')[0]
      stats.byCode[code] = (stats.byCode[code] || 0) + 1
    }
  }
  for (const src of corpus.filter(p => p.length < 256)) {
    for (let n = 0; n <= src.length; n++) {
      const prefix = src.subarray(0, n)
      for (const strict of [false, true]) {
        const mode = strict ? 'strict' : 'compatible'
        check(prefix, { strict }, mode + '-prefix-' + prefixesByMode[mode]++)
        stats.prefixes++
      }
    }
  }
  for (let i = 0; i < cases; i++) {
    const rng = random(seed, i)
    let source = corpus[rng(corpus.length)]
    if (!source.length) source = update
    let bytes = Uint8Array.from(source)
    const at = rng(bytes.length)
    const limits = [...base]
    switch (i % 10) {
      case 0: bytes = bytes.subarray(0, at); break
      case 1: bytes[at] ^= 1 << rng(8); break
      case 2: bytes = bytes.filter((_, i) => i !== at); break
      case 3: bytes = Uint8Array.from([...bytes.slice(0, at), rng(256), ...bytes.slice(at)]); break
      case 4: bytes = Uint8Array.from({ length: 1 + rng(200) }, () => rng(256)); break
      case 5: limits[0] = rng(bytes.length + 1); break
      case 6: limits[1] = [0, 1, 127, 128, 255, 32768, -1][rng(7)]; break
      case 7: limits[2] = rng(70); limits[3] = rng(3); break
      case 8: bytes = Uint8Array.from([...bytes, ...corpus[rng(corpus.length)]]); break
      case 9: bytes = Uint8Array.from([bytes[0], ...Array(1 + rng(9)).fill(128), ...bytes.slice(1)]); break
    }
    check(bytes, { strict: !!rng(2), sizes: pattern(rng), limits }, i)
  }
  assert.equal(prefixesByMode.compatible, prefixesByMode.strict)
  assert.equal(stats.accepted + stats.rejected, stats.prefixes + cases)
  return stats
}
