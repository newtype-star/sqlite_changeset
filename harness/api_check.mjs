// Compare the generated RC3 interface to the immutable 0.1.0 baseline.
// A shallow checkout needs neither another Git ref nor a copied interface.
// Reproduce the digest with: git show 9d65619:pkg.generated.mbti | sha256sum
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const api = readFileSync(new URL('../pkg.generated.mbti', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const legacy = 'e9737f197c63a04a40fd3b283fba1dbe9885a4b96a2c1d84d4ca30d48617d2e3'
const types = new Set(['ApplyAction', 'ApplyConflict', 'ApplyKind', 'ApplyResult', 'Collation',
  'Decision', 'Reconciliation', 'ReplayError', 'Snapshot', 'TableImage'])
const added = [
  'Changegroup::with_schema', 'Collation::binary', 'Collation::compare', 'Collation::custom',
  'Collation::nocase', 'Collation::rtrim', 'Snapshot::apply', 'Snapshot::diff', 'Snapshot::invert',
  'Snapshot::new', 'Snapshot::reconcile', 'Snapshot::tables', 'TableImage::new'
]
const methods = []
const block = /^(?:#derive[^\n]*\n)?(?:pub(?:\(all\))? (?:enum|struct|suberror)|type) (\w+)\b[\s\S]*?\n\n/gm
const original = api.replace(block, (declaration, type) => {
  if (!types.delete(type)) return declaration
  for (const [, name] of declaration.matchAll(/^pub fn ([\w:]+)\(/gm)) methods.push(name)
  return ''
}).replace(/^pub fn (Changegroup::with_schema)\(Snapshot, limits\? : Limits\) -> Self\n/m,
  (_, name) => { methods.push(name); return '' })

assert.deepEqual([...types], [], 'missing additions')
assert.deepEqual(methods.sort(), added, 'unexpected operations')
assert.match(api, /^#as_free_fn\npub fn Snapshot::apply\(/m)
assert.match(api, /^#as_free_fn\(diff_tables\)\npub fn Snapshot::diff\(/m)
assert.equal(createHash('sha256').update(original).digest('hex'), legacy, '0.1.0 interface changed')
console.log('Public API OK: 24 types and 57 functions unchanged, 10 types and 13 functions added')
