// Read the compiler's instrumentation counts, not the number of lines
// printed by "coverage analyze". The separate demo is not a library test.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const cwd = resolve(import.meta.dirname, '..')
const report = execFileSync('moon', ['coverage', 'report', '-f', 'full_summary',
  '-p', 'newtype-star/sqlite_changeset'], { cwd, encoding: 'utf8' })
const sources = new Set(readdirSync(cwd).filter(file => file.endsWith('.mbt') && !/_(wb)?test\.mbt$/.test(file)))
let hit = 0
let total = 0
for (const [, file, n, m] of report.matchAll(/^([^:\r\n]+\.mbt):\s*(\d+)\/(\d+)\s*$/gm)) {
  assert(sources.delete(file), 'unknown or repeated source ' + file)
  assert(Number(m) > 0 && Number(n) <= Number(m))
  hit += Number(n)
  total += Number(m)
  console.log(file, n + '/' + m)
  assert(Number(n) / Number(m) >= 0.90, 'coverage below 90% in ' + file)
}
assert.deepEqual([...sources], [], 'missing coverage data for library files')
assert(total > 0 && report.includes('Total: ' + hit + '/' + total), 'coverage summary mismatch')
console.log('Library points:', hit + '/' + total, (hit * 100 / total).toFixed(2) + '%')
assert(hit / total >= 0.97, 'library coverage below 97%')
