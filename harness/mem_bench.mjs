// Post-GC retained heap, not process RSS or peak allocation. Use one fresh
// V8 heap per operation and compile the shared JS library just once.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { setImmediate as tick } from 'node:timers/promises'
import { loadApi } from './oracle.mjs'

assert.equal(typeof global.gc, 'function', 'run node --expose-gc harness/mem_bench.mjs')
const { values } = parseArgs({ options: {
  rows: { type: 'string', default: '200000' },
  rounds: { type: 'string', default: '7' },
  chunk: { type: 'string', default: '4096' }
} })
const rows = Number(values.rows)
const rounds = Number(values.rounds)
const chunk = Number(values.chunk)
assert(Number.isInteger(rows) && rows > 0 && rows <= 230000, 'input must fit the default 16 MiB limit')
assert(Number.isInteger(rounds) && rounds > 0 && rounds <= 1000)
assert(Number.isInteger(chunk) && chunk > 0 && chunk < 2 ** 31)
const modes = ['decode', 'summarize', 'stream']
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

async function child(name, artifact) {
  const lib = await import(artifact)
  const mode = 1 + modes.indexOf(name)
  assert(mode > 0)
  const data = packet(rows)
  const warm = packet(Math.min(rows, 8192))
  for (let i = 0; i < 6; i++) lib.retain(mode, warm, chunk)
  lib.retain(mode, data, chunk)
  assert.equal(lib.keptRows(), rows)
  const samples = []
  for (let i = 0; i < rounds; i++) {
    lib.retain(0, empty, chunk)
    assert.equal(lib.keptRows(), 0)
    const before = await memory()
    const start = performance.now()
    lib.retain(mode, data, chunk)
    const ms = performance.now() - start
    const after = await memory()
    assert.equal(lib.keptRows(), rows, 'result was not retained')
    assert.equal(data.byteLength, 7 + 71 * rows)
    samples.push({
      ms: +ms.toFixed(3),
      heapUsed: after.heapUsed - before.heapUsed,
      arrayBuffers: after.arrayBuffers - before.arrayBuffers,
      MiBps: +(1000 * data.byteLength / (1024 * 1024 * ms)).toFixed(2)
    })
  }
  const summary = Object.fromEntries(Object.keys(samples[0]).map(k =>
    [k, +median(samples.map(x => x[k])).toFixed(3)]))
  console.log(JSON.stringify({ name, median: summary, samples }))
}

if (process.env.SESSION_BENCH_CHILD) {
  await child(process.env.SESSION_BENCH_CHILD, process.env.SESSION_BENCH_ARTIFACT)
} else {
  const { artifact } = await loadApi()
  console.log(JSON.stringify({ node: process.version, rows, bytes: 7 + 71 * rows, chunk, rounds }))
  for (const name of modes) {
    const line = execFileSync(process.execPath,
      ['--expose-gc', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: {
        ...process.env, SESSION_BENCH_CHILD: name, SESSION_BENCH_ARTIFACT: artifact
      } })
    const result = JSON.parse(line)
    assert.equal(result.name, name)
    assert.equal(result.samples.length, rounds)
    console.log(JSON.stringify(result))
  }
}
