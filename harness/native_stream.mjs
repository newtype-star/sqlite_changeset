import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { promisify } from 'node:util'
import { frames } from './cross_snapshot.mjs'

// The same child handles inversion, grouping and every apply request.
// Request/response backpressure bounds live data to one case at a time.
export async function withReference(exe, run) {
  const child = spawn(exe, [], { stdio: ['pipe', 'pipe', 'inherit'] })
  await once(child, 'spawn')
  const closed = once(child, 'close')
  // A closed pipe may never drain. The write callback reports the failure
  // even after exit, and the stream can also emit a separate error event.
  const write = promisify(child.stdin.write.bind(child.stdin))
  let inputError
  child.stdin.on('error', error => { inputError ??= error })
  const chunks = child.stdout[Symbol.asyncIterator]()
  let unread = Buffer.alloc(0)
  async function read(length) {
    const bytes = Buffer.allocUnsafe(length)
    for (let offset = 0; offset < length;) {
      if (!unread.length) {
        const { done, value } = await chunks.next()
        assert(!done, 'premature end of SQLite reference stream')
        unread = value
      }
      const n = unread.copy(bytes, offset)
      offset += n
      unread = unread.subarray(n)
    }
    return bytes
  }
  async function request(op, inputs) {
    const code = { invert: 0, group: 1, apply: 2 }[op]
    const body = Buffer.concat([Buffer.of(code), frames(inputs)])
    assert(body.length <= 16 * 1024 * 1024, 'oversized request')
    await write(frames([body]))
    const n = (await read(4)).readUInt32BE()
    assert(n >= 4 && n <= 64 * 1024 * 1024, 'invalid SQLite reply length')
    const reply = await read(n)
    const rc = reply.readUInt32BE()
    if (op === 'apply') return reply
    if (rc) throw new Error(`${op} failed with SQLite ${rc}`)
    return reply.subarray(4)
  }
  let completed = false
  try {
    const result = await run(request)
    completed = true
    return result
  } finally {
    child.stdin.end()
    if (!completed) {
      // Stop a writer blocked mid-reply without masking the original error.
      child.stdout.destroy()
      child.kill()
      await closed.catch(() => {})
    } else {
      const [status, signal] = await closed
      assert.equal(status, 0, 'SQLite reference exited unexpectedly: ' + (signal ?? status))
      assert.equal(unread.length, 0)
      if (inputError && !['EPIPE', 'ERR_STREAM_DESTROYED'].includes(inputError.code)) throw inputError
    }
  }
}
