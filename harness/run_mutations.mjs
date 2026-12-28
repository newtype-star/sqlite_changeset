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

// Every mutation must trip a specific public behavior or invariant. The final
// field is the exact name of the test that must fail an assertion.
const legacy = [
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
    'matching inserts and deletes succeed and leave no net effect'],
  ['lose a disjoint remote write', 'conflict.mbt',
    'if lhs[i] == missing {\n      lhs[i] = rhs[i]',
    'if lhs[i] == missing {\n      lhs[i] = missing',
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

const replay = [
  ['apply an explicit new key as part of SET', 'apply.mbt',
    'schema.pk[i] != 0 || row[i] == Undefined', 'row[i] == Undefined',
    'apply ignores the explicit new key of a changeset update'],
  ['delete on a nested constraint omission', 'apply.mbt',
    'ignore(self.force(Constraint, ti, ri, change, column_index=col))',
    'ignore(self.force(Constraint, ti, ri, change, column_index=col))\n    if forced { return None }',
    'nested constraint omit keeps the row displaced by a proposed replace'],
  ['permit REPLACE on NOTFOUND', 'apply.mbt',
    'kind != Data && kind != KeyConflict', 'kind != Data && kind != KeyConflict && kind != NotFound',
    'missing rows cannot be replaced'],
  ['compare a patch payload as old evidence', 'apply.mbt',
    'Delete(old) | Update(old~, ..)', 'Delete(old) | Update(old~, ..) | PatchUpdate(old)',
    'patch locators carry no old values or storage promises'],
  ['ignore NOCASE lengths after a shared NUL', 'collation.mbt',
    'break\n', 'return 0\n',
    'NOCASE keeps different length keys distinct after a shared NUL'],
  ['strip trailing tabs in RTRIM', 'collation.mbt',
    "s[end - 1] == b' '", "(s[end - 1] == b' ' || s[end - 1] == b'\\t')",
    'RTRIM keeps a tab significant in old nonkey values'],
  // The legacy rounding mutation targets BINARY key serialization. This one
  // corrupts mixed INTEGER/REAL comparisons while seeking a snapshot row.
  ['round an integer before comparing it to a real locator', 'key.mbt',
    'return x.compare(truncated)', 'return x.to_double().compare(y)',
    'a real patch locator cannot delete the adjacent unrepresentable integer'],
  ['erase the sign of zero from a nonkey delta', 'diff.mbt',
    'else if a[i] == b[i]', 'else if a[i].compare_storage(b[i]) == 0',
    'a nonkey zero sign alone produces a sparse patch'],
  ['collapse a replacement to a sparse update', 'diff.mbt',
    'columns.all(i => a[i] == b[i])', 'columns.all(i => a[i].compare_storage(b[i]) == 0)',
    'equivalent key representations need an adjacent delete and insert'],
  ['trust numeric patch locators as proof of stored type', 'changegroup.mbt',
    's.may_alias(keys)', 's.may_alias(keys) && keys.any(key => key is Text(_))',
    'a patch delete locator cannot certify the original zero sign'],
  ['accept a positive self comparison', 'image_schema.mbt',
    'self.rules[col].compare(x, x) != 0', 'self.rules[col].compare(x, x) < 0',
    'a nonreflexive comparison fails even with just one text key'],
  ['check only adjacent keys for cycles', 'snapshot.mbt',
    'older = prev', 'older = Some(row)',
    'three pairwise antisymmetric comparisons can form a forbidden cycle'],
  ['publish after the first group', 'apply.mbt',
    'for ti, group in batch.tables {', 'for ti, group in batch.tables {\n    if ti > 0 { break }',
    'a failed later change never publishes an earlier insert'],
  ['enforce commit quotas after every group', 'apply.mbt',
    'state[i] = pass.group(state[i], group, ti)',
    'state[i] = pass.group(state[i], group, ti)\n    ignore(self.commit(state))',
    'a transient extra row may disappear before the commit limit'],
  ['reset the cell counter between branches', 'validate.mbt',
    'let mut cells = prior_cells', 'ignore(prior_cells)\n  let mut cells = 0',
    'joint input accounting precedes cancellation on both branches'],
  ['splice independent edits into a composite key', 'reconcile.mbt',
    'merged[i] = source[i]', 'merged[i] = if left[i] != base[i] { left[i] } else { source[i] }',
    'one decision selects a whole composite key in physical column order'],
  ['resolve a column by taking the whole local row', 'reconcile.mbt',
    '.pick(base[col], left[col], right[col])',
    '.pick(base[col], left[col], right[col])\n        if merged[col] == left[col] { return left }',
    'selecting a local column retains an independent remote write'],
  ['export a tentative decision', 'reconcile.mbt',
    'let from_base = if pending == 0', 'let from_base = if pending >= 0',
    'selecting a local column retains an independent remote write'],
  ['send a local fixup to the common baseline', 'reconcile.mbt',
    'Some(self.diff(preview, format=lhs.format, limits~))',
    'Some(local_state.diff(preview, format=lhs.format, limits~))',
    'mixed choices use net T coordinates, preserve independent cells and isolate outputs']
]

function test(witness) {
  execFileSync('moon', ['check', ...flags], { cwd: sandbox, stdio: 'pipe', timeout: 120000 })
  const args = ['test', ...flags, '--test-failure-json']
  if (witness) args.push('--filter', witness)
  const proc = spawnSync('moon', args, {
    cwd: sandbox, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 120000
  })
  if (proc.error) throw proc.error
  assert.equal(proc.signal, null)
  const text = proc.stdout + '\n' + proc.stderr
  const summary = text.match(/^Total tests: (\d+), passed: (\d+), failed: (\d+)\.$/m)
  assert(summary, 'test driver did not finish\n' + text.slice(-1000))
  const [total, passed, failed] = summary.slice(1).map(Number)
  assert.equal(total, passed + failed)
  if (!witness) {
    assert(proc.status === 0 && total > 0 && failed === 0, text)
    return total
  }
  // Moon can report a Wasm trap or an uncaught error as a failed test.
  // Accept only a completed single-test run with a source-located assertion.
  assert.equal(total, 1, 'missing or ambiguous witness: ' + witness)
  assert(proc.status === 2 && failed === 1, 'survived: ' + witness + '\n' + text.slice(-1000))
  const reports = text.split(/\r?\n/)
    .filter(line => line.startsWith('{'))
    .map(line => JSON.parse(line))
  assert.equal(reports.length, 1, text.slice(-1000))
  const [report] = reports
  assert.equal(report.test_name, witness)
  assert.match(report.message, /^.+\.mbt:\d+:\d+-\d+:\d+@\S+ FAILED: /, text.slice(-1000))
  return report.message.split('@', 1)[0]
}

try {
  for (const file of sourceFiles) copyFileSync(join(root, file), join(sandbox, file))
  const changes = [...legacy, ...replay]
  assert.equal(legacy.length, 10)
  assert(replay.length >= 10)
  assert.equal(new Set(changes.map(([name]) => name)).size, changes.length)
  // Catch stale or ambiguous source anchors before recompiling any variant.
  const originals = new Map()
  for (const [name, file, before] of changes) {
    if (!originals.has(file)) {
      originals.set(file, readFileSync(join(sandbox, file), 'utf8').replaceAll('\r\n', '\n'))
    }
    assert.equal(originals.get(file).split(before).length, 2, 'mutation anchor must be unique: ' + name)
  }
  console.log('Baseline passed:', test())
  let killed = 0
  for (const [name, file, before, after, witness] of changes) {
    const path = join(sandbox, file)
    const original = originals.get(file)
    try {
      writeFileSync(path, original.replace(before, after))
      const location = test(witness)
      killed++
      console.log('Killed:', name, '=>', witness, '(' + location + ')')
    } finally {
      writeFileSync(path, original)
    }
  }
  assert.equal(killed, changes.length)
  console.log('Mutations killed:', killed + '/' + changes.length,
    '(' + legacy.length + ' legacy, ' + replay.length + ' replay)')
} finally {
  rmSync(sandbox, { recursive: true, force: true, maxRetries: 3 })
}
