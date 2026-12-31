// Compile once, then use a fresh V8 heap per operation and size. Heap and
// arrayBuffers are post-GC deltas. RSS is sampled independently. maxRSS is
// the process high-water mark in bytes, including setup and warm-up.
// node --expose-gc harness/mem_bench.mjs --suite snapshot --rows 1000 --rounds 3
// Omit --rows for 1k / 10k / 100k. The default suite is the original codec.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { setImmediate as tick } from 'node:timers/promises'
import { loadApi } from './oracle.mjs'

assert.equal(typeof global.gc, 'function', 'run node --expose-gc harness/mem_bench.mjs')
const { values } = parseArgs({ options: {
  suite: { type: 'string', default: 'codec' },
  rows: { type: 'string' },
  rounds: { type: 'string', default: '7' },
  chunk: { type: 'string', default: '4096' }
} })
const { suite } = values
assert(['codec', 'snapshot'].includes(suite), 'expected --suite codec|snapshot')
const sizes = values.rows !== undefined ? [Number(values.rows)]
  : suite === 'codec' ? [200000] : [1000, 10000, 100000]
const rounds = Number(values.rounds)
const chunk = Number(values.chunk)
for (const n of sizes) {
  assert(Number.isInteger(n))
  if (suite === 'codec') assert(n > 0 && n <= 230000, 'input must fit the default 16 MiB limit')
  else assert(n >= 100 && n <= 100000, 'snapshot requires 100..100000 rows')
}
assert(Number.isInteger(rounds) && rounds > 0 && rounds <= 1000)
assert(Number.isInteger(chunk) && chunk > 0 && chunk < 2 ** 31)
const modes = suite === 'codec' ? ['decode', 'summarize', 'stream'] : [
  'build', 'apply-sparse', 'apply-dense', 'rollback', 'diff-equal',
  'diff-sparse', 'diff-replace', 'custom', 'reconcile'
]
const empty = new Uint8Array()

// One T table with INTEGER primary key, 32-byte TEXT and 24-byte BLOB.
// The synthetic buffer is built before timing and before taking the baseline.
function packet(n) {
  const bytes = new Uint8Array(7 + 71 * n)
  bytes.set([0x54, 3, 1, 0, 0, 0x74, 0])
  const view = new DataView(bytes.buffer)
  for (let i = 0, at = 7; i < n; i++, at += 71) {
    bytes.set([0x12, 0, 1], at)
    view.setBigInt64(at + 3, BigInt(i + 1))
    bytes.set([3, 32], at + 11)
    bytes.fill(65 + i % 26, at + 13, at + 45)
    bytes.set([4, 24], at + 45)
    bytes.fill(i % 256, at + 47, at + 71)
  }
  return bytes
}

async function memory() {
  await tick()
  global.gc()
  await tick()
  global.gc()
  return process.memoryUsage()
}

function median(arr) {
  const a = [...arr].sort((a, b) => a - b)
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2
}

function codecProbe(lib, name, rows) {
  const mode = 1 + modes.indexOf(name)
  const data = packet(rows)
  const warm = packet(Math.min(rows, 8192))
  for (let i = 0; i < 6; i++) lib.retain(mode, warm, chunk)
  lib.retain(mode, data, chunk)
  assert.equal(lib.keptRows(), rows)
  return {
    units: rows,
    bytes: data.byteLength,
    retain(keep) { lib.retain(keep ? mode : 0, keep ? data : empty, chunk) },
    check(keep) {
      assert.equal(lib.keptRows(), keep ? rows : 0)
      assert.equal(data.byteLength, 7 + 71 * rows)
    }
  }
}

function snapshotProbe(lib, name, rows) {
  const sparse = ['apply-sparse', 'diff-sparse', 'custom'].includes(name)
  const units = name === 'reconcile' ? Math.floor(rows / 100) : sparse ? 10 : rows
  lib.prepareSnapshot(name, Math.min(rows, 1000))
  for (let i = 0; i < 6; i++) lib.retainSnapshot(true)
  lib.prepareSnapshot(name, rows)
  lib.retainSnapshot(true)
  return {
    units,
    retain: lib.retainSnapshot,
    inspect() {
      const stats = JSON.parse(lib.snapshotStats())
      const { inputBytes, buildCmp, runCmp, result } = stats
      if (name === 'custom') assert(buildCmp > 0 && runCmp > 0)
      else assert.deepEqual([buildCmp, runCmp], [0, 0])
      if (name === 'build') {
        assert.equal(result.rows, rows)
      } else if (name === 'rollback') {
        assert.equal(result.unchanged, rows)
        assert.equal(result.failedAt, rows - 1)
      } else if (name.startsWith('diff-')) {
        const pairs = name === 'diff-replace' ? rows : 0
        assert.deepEqual([result.deletes, result.inserts, result.updates],
          [pairs, pairs, sparse ? 10 : 0])
        assert.equal(result.outputBytes === 0, name === 'diff-equal')
      } else {
        assert.equal(result.updates, units)
        assert.equal(result.conflicts, name === 'reconcile' ? units : 0)
        if (name === 'reconcile') assert(result.outputBytes > 0)
      }
      assert.equal(inputBytes === 0, name === 'build' || name.startsWith('diff-'))
      return stats
    }
  }
}

async function child(name, rows, artifact) {
  assert(modes.includes(name) && sizes.includes(rows))
  const lib = await import(artifact)
  const probe = suite === 'codec' ? codecProbe(lib, name, rows) : snapshotProbe(lib, name, rows)
  const samples = []
  for (let i = 0; i < rounds; i++) {
    probe.retain(false)
    probe.check?.(false)
    const before = await memory()
    const start = performance.now()
    probe.retain(true)
    const ms = performance.now() - start
    const after = await memory()
    probe.check?.(true)
    samples.push({
      ms: +ms.toFixed(6),
      heapUsed: after.heapUsed - before.heapUsed,
      arrayBuffers: after.arrayBuffers - before.arrayBuffers,
      rss: after.rss,
      rssDelta: after.rss - before.rss,
      maxRSS: process.resourceUsage().maxRSS * 1024,
      unitsPerSecond: Math.round(1000 * probe.units / ms),
      ...(probe.bytes && { MiBps: +(1000 * probe.bytes / (1024 * 1024 * ms)).toFixed(2) })
    })
  }
  const summary = Object.fromEntries(Object.keys(samples[0]).map(k =>
    [k, +median(samples.map(x => x[k])).toFixed(6)]))
  const peakRSS = samples.at(-1).maxRSS
  console.log(JSON.stringify({
    name, rows, units: probe.units, ...probe.inspect?.(), peakRSS, median: summary, samples
  }))
}

if (process.env.SESSION_BENCH_CHILD) {
  await child(process.env.SESSION_BENCH_CHILD, Number(process.env.SESSION_BENCH_ROWS),
    process.env.SESSION_BENCH_ARTIFACT)
} else {
  const { artifact } = await loadApi()
  const info = suite === 'codec' ? { rows: sizes[0], bytes: 7 + 71 * sizes[0], chunk } : { sizes }
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch, suite,
    runnerBytes: statSync(new URL(artifact)).size, ...info, rounds
  }))
  for (const rows of sizes) for (const name of modes) {
    const line = execFileSync(process.execPath,
      ['--expose-gc', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: {
        ...process.env, SESSION_BENCH_CHILD: name, SESSION_BENCH_ROWS: String(rows),
        SESSION_BENCH_ARTIFACT: artifact
      } })
    const result = JSON.parse(line)
    assert.equal(result.name, name)
    assert.equal(result.rows, rows)
    assert.equal(result.samples.length, rounds)
    console.log(JSON.stringify(result))
  }
}
