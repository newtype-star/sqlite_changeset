// From the repository root: node examples/dual_sync/run.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { commit, open, record, snapshot, verify } from './database.mjs'
import { baseline, expected, local, remote } from './fixtures.mjs'

open(':memory:', db => {
  console.log('Node', process.version, 'SQLite', db.prepare('SELECT sqlite_version() v').get().v)
  for (const method of ['createSession', 'applyChangeset']) {
    assert.equal(typeof db[method], 'function', `node:sqlite requires DatabaseSync.${method}()`)
  }
  for (const flag of ['ENABLE_SESSION', 'ENABLE_PREUPDATE_HOOK']) {
    assert.equal(db.prepare('SELECT sqlite_compileoption_used(?) ok').get(flag).ok, 1, flag)
  }
})

const output = execFileSync('moon', [
  'build', '.', '--target', 'js', '--release', '--deny-warn', '--frozen', '--output-json'
], { cwd: import.meta.dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const artifact = output.trim().split('\n').map(line => JSON.parse(line))
  .find(m => m.$message_type === 'artifact' && m.package === 'newtype-star/dual_sync')
assert(artifact, 'Missing release engine')
const { syncPlan } = await import(pathToFileURL(artifact.path))

// Only the envelope is decoded here. The three packets remain Uint8Arrays.
function plan(base, left, right, lhs, rhs, patch) {
  const result = syncPlan(JSON.stringify(base), JSON.stringify(left), JSON.stringify(right), lhs, rhs, patch)
  assert(result instanceof Uint8Array && result.length)
  const utf8 = new TextDecoder('utf-8', { fatal: true })
  if (result[0]) throw new Error(utf8.decode(result.subarray(1)))
  const view = new DataView(result.buffer, result.byteOffset, result.byteLength)
  let pos = 1
  function packet() {
    const size = view.getUint32(pos)
    pos += 4
    assert(size <= result.length - pos)
    const bytes = result.subarray(pos, pos + size)
    pos += size
    if (size) assert.equal(bytes[0], patch ? 0x50 : 0x54)
    return bytes
  }
  const fromBase = packet()
  const fromLocal = packet()
  const fromRemote = packet()
  return { fromBase, fromLocal, fromRemote, report: JSON.parse(utf8.decode(result.subarray(pos))) }
}

function branch(file, edits, base) {
  return open(file, db => {
    db.exec(baseline)
    assert.deepEqual(snapshot(db), base)
    const logs = record(db, edits)
    return { logs, state: snapshot(db) }
  })
}

function image(sql) {
  return open(':memory:', db => {
    db.exec(sql)
    return snapshot(db)
  })
}

function applyFile(file, start, target, delta, status = 'applied') {
  const result = open(file, db => commit(db, start, target, delta))
  assert.equal(result, status)
  verify(file, target)
  return result
}

// A real reader prevents the writer's final COMMIT in rollback-journal
// mode. Check the writer actually reached the target before rolling back.
function interruptCommit(file, start, target, delta) {
  open(file, reader => {
    assert.equal(reader.prepare('PRAGMA journal_mode=DELETE').get().journal_mode, 'delete')
    reader.exec('BEGIN')
    assert.deepEqual(snapshot(reader), start)
    open(file, writer => {
      writer.exec('PRAGMA busy_timeout=0')
      assert.throws(() => commit(writer, start, target, delta), { errcode: 5 }) // SQLITE_BUSY
      assert(writer.isTransaction)
      assert.deepEqual(snapshot(writer), target)
    })
    assert.deepEqual(snapshot(reader), start)
  })
  verify(file, start)
}

function rejectsWrongPacket(file, start, target, fromBase) {
  // B -> M is unsafe on an edited replica. Exercise both a false return
  // (ABORT) and an exception from the actual node:sqlite conflict handler.
  assert.throws(() => open(file, db => commit(db, start, target, fromBase)), /SQLite aborted changeset/)
  verify(file, start)
  const failure = new Error('example callback failed')
  assert.throws(() => open(file, db => {
    db.exec('BEGIN IMMEDIATE')
    db.applyChangeset(fromBase, { onConflict() { throw failure } })
  }), e => e === failure)
  verify(file, start)
  // Even a successful SQLite call cannot replace the postcondition check.
  assert.throws(() => open(file, db => commit(db, start, target, new Uint8Array())), /state mismatch before commit/)
  verify(file, start)
}

function rejectsStalePlan(file, start, target, delta) {
  const changed = open(file, db => {
    // An unrelated writer changed only the sign bit of one REAL.
    db.exec("UPDATE labels SET weight=0.0 WHERE label='pin'")
    return snapshot(db)
  })
  assert.notDeepEqual(changed, start)
  assert.throws(() => open(file, db => commit(db, start, target, delta)), /Stale plan/)
  verify(file, changed)
}

function synchronize(directory) {
  const base = image(baseline)
  const expectedState = image(expected)
  // Pin representations independently of the same extractor's use below.
  const [, [labels, notes]] = base
  assert.deepEqual(labels.at(-1)[1], [['t', '70696E'], ['i', '7'], ['r', '8000000000000000']])
  assert.deepEqual(notes.at(-1)[2], [['i', '9007199254740993'], ['t', '61FF0062'], ['n'], ['b', '']])
  const left = join(directory, 'local.db')
  const right = join(directory, 'remote.db')
  const l = branch(left, local, base)
  const r = branch(right, remote, base)
  verify(left, l.state)
  verify(right, r.state)
  // Only copy closed, quiescent files. Patchsets are tried on fresh copies,
  // never on replicas already updated with changesets.
  const leftCopy = join(directory, 'local-p.db')
  const rightCopy = join(directory, 'remote-p.db')
  copyFileSync(left, leftCopy)
  copyFileSync(right, rightCopy)

  for (const [format, a, b] of [['t', left, right], ['p', leftCopy, rightCopy]]) {
    const patch = format === 'p'
    const { fromBase, fromLocal, fromRemote, report } = plan(
      base, l.state, r.state, l.logs[format], r.logs[format], patch
    )
    assert.equal(report.conflicts, 4)
    assert.equal(report.notesGlobalConflicts, 2)
    assert.equal(report.localReplacements, 1)
    assert.deepEqual(report.choices.map(c => [c.table, c.kind, c.column, c.decision]), [
      ['labels', 'UpdateUpdateColumn', 2, 'KeepBase'],
      ['labels', 'InsertInsert', null, 'Remote'],
      ['notes', 'UpdateUpdateColumn', 1, 'Local'],
      ['notes', 'UpdateUpdateColumn', 3, 'Remote']
    ])

    // Derive M by replaying B -> M on a clean SQLite database and compare
    // it with independently written SQL, never fed to the planner.
    const target = open(':memory:', db => {
      db.exec(baseline)
      assert.equal(commit(db, base, expectedState, fromBase), 'applied')
      return snapshot(db)
    })
    rejectsWrongPacket(a, l.state, target, fromBase)
    const stale = join(directory, `external-${format}.db`)
    copyFileSync(b, stale)
    rejectsStalePlan(stale, r.state, target, fromRemote)

    applyFile(a, l.state, target, fromLocal)
    interruptCommit(b, r.state, target, fromRemote)
    verify(a, target)
    // Retry both files with the *same* plan, even after the first committed.
    const retry = [
      applyFile(a, l.state, target, fromLocal, 'already applied'),
      applyFile(b, r.state, target, fromRemote)
    ]
    const empty = new Uint8Array()
    const idle = plan(target, target, target, empty, empty, patch)
    for (const delta of [idle.fromBase, idle.fromLocal, idle.fromRemote]) assert.equal(delta.length, 0)
    assert.equal(idle.report.conflicts, 0)
    const zeroBytes = [
      applyFile(a, target, target, idle.fromLocal),
      applyFile(b, target, target, idle.fromRemote)
    ]
    console.log(JSON.stringify({
      format, ...report, retry, zeroBytes,
      bytes: { fromBase: fromBase.length, fromLocal: fromLocal.length, fromRemote: fromRemote.length }
    }))
  }
}

const directory = mkdtempSync(join(tmpdir(), 'sqlite-changeset-dual-'))
try {
  synchronize(directory)
} finally {
  rmSync(directory, { recursive: true, force: true, maxRetries: 3 })
}
console.log('dual sync OK')
