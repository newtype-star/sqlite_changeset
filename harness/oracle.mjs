// One release build and one ESM import per process. No compilation, SQL or
// subprocess at the JS/MoonBit boundary during any individual test case.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { database, capture } from './sqlite.mjs'
import { diff, changegroup, conflict } from './scenarios.mjs'
import { stream, fuzz, shrink } from './robustness.mjs'
import { cross } from './cross.mjs'
import { frames } from './cross_snapshot.mjs'
export { frames }

const cwd = join(import.meta.dirname, 'runner')
let loaded

export function environment() {
  return database('', db => {
    const { version, source } = db.prepare(
      'select sqlite_version() as version, sqlite_source_id() as source'
    ).get()
    assert.equal(version, '3.53.4', 'the reference observations are version-specific')
    const flags = ['ENABLE_SESSION', 'ENABLE_PREUPDATE_HOOK']
    for (const flag of flags) {
      assert.equal(db.prepare('select sqlite_compileoption_used(?) as ok').get(flag).ok, 1, flag)
    }
    const pair = capture('CREATE TABLE x(k PRIMARY KEY)', 'INSERT INTO x VALUES(1)')
    assert.equal(pair.t[0], 0x54)
    assert.equal(pair.p[0], 0x50)
    return { node: process.version, sqlite: version, source, flags }
  })
}

const text = new TextDecoder('utf-8', { fatal: true })
function unpack(bytes) {
  assert(bytes instanceof Uint8Array && bytes.length > 0, 'invalid bridge response')
  if (bytes[0] === 1) throw new Error(text.decode(bytes.subarray(1)))
  assert.equal(bytes[0], 0)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let at = 1
  function integer() {
    const n = view.getUint32(at)
    at += 4
    return n
  }
  function frame() {
    const len = integer()
    assert(len <= bytes.length - at, 'short bridge response')
    const field = bytes.subarray(at, at + len)
    at += len
    return field
  }
  return { integer, frame, rest: () => bytes.subarray(at) }
}

async function compile() {
  const stdout = execFileSync('moon', [
    'build', 'js', '--target', 'js', '--release', '--frozen', '--deny-warn', '--output-json'
  ], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  const artifact = stdout.trim().split('\n').map(line => JSON.parse(line))
    .find(m => m.$message_type === 'artifact' && m.package === 'newtype-star/session_oracle/js')
  assert(artifact, 'missing release JS artifact')
  const lib = await import(pathToFileURL(artifact.path))
  return {
    lib,
    artifact: pathToFileURL(artifact.path).href,
    codec(bytes, patch) {
      const { integer, frame, rest } = unpack(lib.codec(bytes, patch))
      const result = {
        patchBytes: integer(), dropped: integer(), changes: integer(),
        indirect: integer(), tables: integer(),
        round: frame(), patch: frame(), inverse: frame()
      }
      assert.equal(rest().length, 0)
      return result
    },
    group(packets, patch) {
      return unpack(lib.group(frames(packets), patch)).rest()
    },
    merge(a, b, policy, patch) {
      const { frame, rest } = unpack(lib.merge(a, b, policy, patch))
      const report = JSON.parse(text.decode(frame()))
      return { ...report, bytes: rest() }
    }
  }
}

export function loadApi() {
  return loaded ??= compile()
}

function positive(raw, fallback) {
  const n = Number(raw ?? fallback)
  assert(Number.isInteger(n) && n >= 1 && n <= 0xffffffff, 'expected a positive 32-bit integer')
  return n
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { seed: { type: 'string' }, cases: { type: 'string' },
      hex: { type: 'string' }, error: { type: 'string' }, strict: { type: 'boolean' },
      native: { type: 'boolean' }, sqlite: { type: 'string' } }
  })
  const [suite] = positionals
  const suites = { diff, changegroup, conflict, stream, fuzz, shrink, cross,
    async apply(api, count, seed) {
      assert(values.sqlite, 'apply requires --sqlite /path/to/sqlite-amalgamation-3530400')
      const { runNative } = await import('./native_ref.mjs')
      return runNative(api, values.sqlite, count, seed)
    } }
  assert(positionals.length === 1 && Object.hasOwn(suites, suite),
    'usage: node harness/oracle.mjs diff|changegroup|conflict|stream|fuzz|shrink|cross|apply [--seed N] [--cases N] [--native] [--sqlite DIR]')
  const seed = positive(values.seed, 39)
  const cases = values.cases ? positive(values.cases) : undefined
  console.log(JSON.stringify(environment()))
  const api = await loadApi()
  const start = performance.now()
  const result = suite === 'cross' ? cross(api, frames, seed, values.native)
    : suite === 'shrink' ? shrink(api, values) : await suites[suite](api, cases, seed)
  console.log(JSON.stringify({ suite, ...result, elapsedMs: Math.round(performance.now() - start) }))
}

if (import.meta.main) await main()
