// Inject one behavioral error at a time into an isolated module. A build
// failure, missing test or crash of the test process is never counted as a kill.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const build = join(root, '_build')
mkdirSync(build, { recursive: true })
assert(lstatSync(build).isDirectory())
const sandbox = mkdtempSync(join(build, 'mutation-'))
assert.equal(dirname(realpathSync(sandbox)), realpathSync(build))
const flags = ['--target', 'wasm', '--frozen', '--deny-warn']
const sourceFiles = readdirSync(root).filter(f =>
  f.endsWith('.mbt') || ['moon.mod', 'moon.pkg', 'README.mbt.md', 'README.md', 'LICENSE'].includes(f))

// The final string names an existing, independently authored test. Require
// that test to fail, not merely some unrelated assertion in the module.
const changes = [
  ['flatten PK ordinals', 'encode.mbt',
    'buf.write_bytesview(table.pk)',
    'for value in table.pk { buf.write_byte(if value == 0 { 0 } else { 1 }) }',
    'write the SQLite 3.53.4 update and compact delete vectors'],
  ['confuse absent with NULL', 'encode.mbt',
    'Undefined => buf.write_byte(0)', 'Undefined => buf.write_byte(5)',
    'native update, inverse and patch bytes'],
  ['pad a compact patch delete', 'encode.mbt',
    'buf.write_byte(opcode)',
    'buf.write_byte(opcode)\n      if change.op is PatchDelete(_) { buf.write_byte(0) }',
    'write the SQLite 3.53.4 update and compact delete vectors'],
  ['drop explicit new keys during inversion', 'transform.mbt',
    'if new[col] is Undefined {', 'if old[col] != Undefined {',
    'swap provided NOCASE key, preserve absent key and indirect flag'],
  ['round an Int64 through binary64', 'key.mbt',
    'out.write_int64_be(x)', 'out.write_int64_be(x.to_double().to_int64())',
    'storage order and canonical keys agree at binary64 rounding boundaries'],
  ['combine indirect flags with OR', 'changegroup.mbt',
    'row.change.indirect && incoming.indirect', 'row.change.indirect || incoming.indirect',
    'changeset composition and exact mask contraction'],
  ['reject insert/delete cancellation', 'changegroup.mbt',
    '(Insert(_), Delete(_) | PatchDelete(_)) => Ok(None)',
    '(Insert(_), Delete(_) | PatchDelete(_)) => Err(())',
    'changeset composition and exact mask contraction'],
  ['lose a disjoint remote write', 'conflict.mbt',
    'if lhs[i] == Undefined {\n      values[i] = rhs[i]',
    'if lhs[i] == Undefined {\n      values[i] = lhs[i]',
    'T disjoint updates combine both original and final masks'],
  ['misplace an incomplete value', 'decode.mbt',
    'self.problem(UnexpectedEof, at, row=true, col=self.column())',
    'self.problem(UnexpectedEof, at - 1, row=true, col=self.column())',
    'extended varint spellings and definite overflow before the fifth byte'],
  ['rewrite an inserted key from a patch locator', 'changegroup.mbt',
    'patch_overlay(pk, a, b)\n      Ok(Some(Insert(b)))',
    'fill_undefined(b, a)\n      Ok(Some(Insert(b)))',
    'a numerically equal patch locator never overwrites an inserted key']
]

function test() {
  execFileSync('moon', ['check', ...flags], { cwd: sandbox, stdio: 'pipe' })
  const proc = spawnSync('moon', ['test', ...flags], {
    cwd: sandbox, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 120000
  })
  if (proc.error) throw proc.error
  assert.equal(proc.signal, null)
  const text = proc.stdout + proc.stderr
  const summary = text.match(/Total tests: (\d+), passed: (\d+), failed: (\d+)/)
  assert(summary, 'test driver did not finish\n' + text.slice(-1000))
  const [total, passed, failed] = summary.slice(1).map(Number)
  assert.equal(total, passed + failed)
  return { status: proc.status, total, failed, text }
}

try {
  for (const file of sourceFiles) copyFileSync(join(root, file), join(sandbox, file))
  const baseline = test()
  assert(baseline.status === 0 && baseline.total > 0 && baseline.failed === 0, baseline.text)
  console.log('Baseline passed:', baseline.total)
  let killed = 0
  for (const [name, file, before, after, witness] of changes) {
    const path = join(sandbox, file)
    const original = readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
    assert.equal(original.split(before).length, 2, 'mutation anchor must be unique: ' + name)
    try {
      writeFileSync(path, original.replace(before, after))
      const result = test()
      assert.equal(result.total, baseline.total, 'test count changed')
      const failures = result.text.split(/\r?\n/).filter(line => line.includes(') failed:'))
      assert(result.status !== 0 && result.failed > 0, 'survived: ' + name)
      assert(failures.some(line => line.includes('("' + witness + '") failed:')),
        name + ' missing witness: ' + witness + '\n' + failures.join('\n').slice(0, 1200))
      killed++
      console.log('Killed:', name, '(failed tests: ' + result.failed + ')')
    } finally {
      writeFileSync(path, original)
    }
  }
  assert.equal(killed, changes.length)
  console.log('Mutations killed:', killed + '/' + changes.length)
} finally {
  rmSync(sandbox, { recursive: true, force: true, maxRetries: 3 })
}
