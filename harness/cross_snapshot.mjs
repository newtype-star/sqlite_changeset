// The JS oracle and the embedded corpus send the same binary commands.
// Only control data goes through JSON on return. Tables, packets and callback
// rows stay in the Session wire format all the way to the caller.
import assert from 'node:assert/strict'

export function frames(packets) {
  const out = new Uint8Array(packets.reduce((n, packet) => n + 4 + packet.length, 0))
  const view = new DataView(out.buffer)
  let at = 0
  for (const p of packets) {
    assert(p instanceof Uint8Array)
    view.setUint32(at, p.length)
    out.set(p, at + 4)
    at += 4 + p.length
  }
  return out
}

function integers(values) {
  const bytes = Buffer.alloc(values.length * 4)
  values.forEach((n, i) => {
    assert(Number.isInteger(n))
    bytes.writeInt32BE(n, i * 4)
  })
  return bytes
}

function limits({ maxBytes = 16777216, maxColumns = 2000, maxCells = 1000000,
  maxTables = 4096, maxRows = maxCells } = {}) {
  return integers([maxBytes, maxColumns, maxCells, maxTables, maxRows])
}

function controls(values, max, callbacks = false) {
  return Buffer.from(values.map(x => {
    if (callbacks && x === 'raise') return 255
    const n = Number(x)
    assert(Number.isInteger(n) && n >= 0 && n <= max, 'bad command control')
    return n
  }))
}

// Collations are indexed by physical column. 0..3 = Binary, NoCase, RTrim,
// Dashless. 4..6 exercise invalid custom comparators, without shipping code.
function metadata(rules) {
  return frames(rules.map(({ integerPk = false, collations = [], notNull = [] }) =>
    Buffer.concat([Buffer.of(+integerPk), frames([controls(collations, 6), integers(notNull)])])))
}

// 7 apply, 8 diff, 9 group (or invert), 10 reconcile. Bit 4 means P,
// including zero-length P. Images use T INSERTs and retain empty table headers.
// Each field is length-prefixed. The first field starts with version and
// mode (1 = inverse, 2 = opposite RHS format, even for empty inputs),
// then three sets of signed big-endian limits. The other
// fields carry the image, two sets of table descriptors, callback scripts
// and packets. The sole packet for 8 is the target image.
//
// For callback scripts, 0/1 = reject/select, 0/1/2 = Omit/Replace/Abort,
// and 0/1/2/3 = Pending/Local/Remote/KeepBase. 'raise' forces an exception.
// A script can be shorter than its trace (defaults: select, Abort, Pending).
export function snapshotPayload({ op, patch = false, remotePatch = patch, invert = false,
  base, rules = [], targetRules = rules,
  limits: operation, baseLimits, targetLimits, filters = [], actions = [], decisions = [], packets }) {
  assert([7, 8, 9, 10].includes(op))
  assert(op === 9 || !invert)
  assert(op === 10 || remotePatch === patch)
  assert(op === 9 && !invert ? packets.length > 0 : packets.length === (op === 10 ? 2 : 1))
  const mode = remotePatch !== patch ? 2 : +invert
  const settings = Buffer.concat([Buffer.of(1, mode), limits(operation),
    limits(baseLimits), limits(targetLimits)])
  return frames([settings, base, metadata(rules), metadata(op === 8 ? targetRules : []),
    controls(filters, 1, true), controls(actions, 2, true), controls(decisions, 3, true), ...packets])
}

const decoder = new TextDecoder('utf-8', { fatal: true })

// Read the actual output tag, even if the encoded batch is empty. Each
// conflict adds exactly two frames after the six state/delta fields.
export function snapshotResult(raw, patch = false) {
  const bytes = Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength)
  assert.equal(bytes[0], 1, 'unknown snapshot response version')
  assert.equal(bytes[1], +patch, 'lost packet format')
  let at = 2
  function read() {
    const length = bytes.readUInt32BE(at)
    at += 4
    assert(length <= bytes.length - at, 'short snapshot result')
    const value = bytes.subarray(at, at + length)
    at += length
    return value
  }
  const info = JSON.parse(decoder.decode(read()))
  assert.equal(info.ok, info.error === null)
  const result = { ...info, state: read(), bytes: read(), localState: read(),
    remoteState: read(), localDiff: read(), remoteDiff: read() }
  if (!result.hasOutput) assert.equal(result.bytes.length, 0, 'unexpected output bytes')
  if (!result.ok) assert(!result.hasOutput, 'packet returned on failure')
  if (result.pending !== null) assert.equal(result.hasOutput, result.pending === 0)
  for (const event of result.trace) {
    if (!('action' in event)) continue
    event.incoming = read()
    const current = read()
    event.current = current.length ? current : null
  }
  assert.equal(at, bytes.length, 'excess snapshot result data')
  return result
}

export function snapshotCommand(api, command) {
  const code = command.op | (command.patch ? 16 : 0)
  const packet = Buffer.concat([Buffer.of(code), snapshotPayload(command)])
  return snapshotResult(api.lib.replay(packet), command.patch)
}
