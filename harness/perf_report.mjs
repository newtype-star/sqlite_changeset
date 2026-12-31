// Read one RC3 release benchmark log. Throughput derives from the rounded
// mean in that log. The measured binary includes the black-box test driver.
// moon bench --target wasm --release --frozen --deny-warn --no-parallelize > bench.txt
// node harness/perf_report.mjs --target wasm --input bench.txt [--archive library.zip]
// For snapshot_bench_test.mbt -i 0 add --smoke. Omit --input to read stdin.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs, stripVTControlCharacters } from 'node:util'

const { values } = parseArgs({ options: {
  target: { type: 'string' }, input: { type: 'string' },
  artifact: { type: 'string' }, archive: { type: 'string' }, smoke: { type: 'boolean' }
} })
const { target, archive, smoke } = values
assert(['wasm', 'wasm-gc', 'js', 'native'].includes(target), 'expected --target wasm|wasm-gc|js|native')
const log = stripVTControlCharacters(readFileSync(values.input ?? 0, 'utf8'))
assert.match(log, /Total tests: ([1-9]\d*), passed: \1, failed: 0\./)
assert.doesNotMatch(log, /failed: [1-9]/)
const names = ['build', 'apply-sparse', 'apply-dense', 'rollback', 'diff-equal',
  'diff-sparse', 'diff-replace', 'custom', 'reconcile']
const sizes = smoke ? [1000] : [1000, 10000, 100000]
const expected = new Set(sizes.flatMap(n => names.map(name => n + '/' + name)))
const toUs = { ns: 0.001, 'µs': 1, 'μs': 1, us: 1, ms: 1000, s: 1000000 }
const results = []
for (const line of log.split(/\r?\n/)) {
  if (!line.startsWith('snapshot n=')) continue
  const match = /^snapshot n=(\d+) ([a-z-]+)(?: buildCmp=(\d+) applyCmp=(\d+) diffCmp=(\d+))? units=(\d+)\s+([\d.]+) ([nµμum]?s)\s+±\s+([\d.]+) ([nµμum]?s)\s/.exec(line)
  assert(match, 'unexpected benchmark line: ' + line)
  const [, n, name, build, apply, diff, count, mean, unit, deviation, devUnit] = match
  assert(expected.delete(n + '/' + name), 'unexpected or repeated measurement: ' + line)
  const meanUs = Number(mean) * toUs[unit]
  const stdDevUs = Number(deviation) * toUs[devUnit]
  const units = Number(count)
  assert(meanUs > 0 && stdDevUs >= 0 && units > 0)
  const comparisons = name === 'custom'
    ? { buildCmp: Number(build), applyCmp: Number(apply), diffCmp: Number(diff) } : {}
  if (name === 'custom') assert(build > 0 && apply > 0 && diff >= 0)
  results.push({
    rows: Number(n), name, units, ...comparisons,
    meanUs: +meanUs.toFixed(5), stdDevUs: +stdDevUs.toFixed(5),
    unitsPerSecond: Math.round(units * 1e6 / meanUs)
  })
}
assert.equal(expected.size, 0, 'missing measurements: ' + [...expected].join(', '))
const base = join(import.meta.dirname, '..', '_build', target, 'release', 'bench',
  'sqlite_changeset.blackbox_test')
const suffixes = target === 'native' ? ['.exe', '.out', ''] : [target === 'js' ? '.js' : '.wasm']
const artifact = values.artifact ?? suffixes.map(s => base + s).find(existsSync)
assert(artifact, 'cannot locate black-box benchmark driver, supply --artifact PATH')
console.log(JSON.stringify({
  target, benchBytes: statSync(artifact).size, archiveBytes: archive && statSync(archive).size, results
}))
