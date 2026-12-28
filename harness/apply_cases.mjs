// Build Session inputs with independent SQL recordings. A recording table
// deliberately has no affinity, NOT NULL or custom collation. The destination
// schema below is applied only by SQLite/C and the Snapshot under test.
import assert from 'node:assert/strict'
import { capture, database, hex, list, pick, quote, random, transaction, value } from './sqlite.mjs'

export const strata = ['BINARY', 'NOCASE', 'RTRIM', 'DASHLESS', 'numeric', 'rowidNotNull']
const col = i => 'c' + i

export function table(name, width, rows, { pk = [0], rule = 0, integerPk = false,
  notNull = [], withoutRowid = false, extra = '' } = {}) {
  assert(width < 128) // one-byte width in the recorded table header
  const collations = list(width, i => i < 2 ? rule : 0)
  return { name, pk, collations, notNull, integerPk, withoutRowid, extra, rows }
}

function ddl(t, source = false) {
  const defs = t.collations.map((id, i) => {
    if (source) return col(i)
    const type = t.integerPk && t.pk.includes(i) ? ' INTEGER' : ''
    return col(i) + type + (id ? ' COLLATE ' + strata[id] : '') +
      (t.notNull.includes(i) ? ' NOT NULL' : '') +
      (i === t.collations.length - 1 ? t.extra : '')
  })
  defs.push('PRIMARY KEY(' + t.pk.map(col).join(',') + ')')
  return 'CREATE TABLE ' + quote(t.name) + '(' + defs.join(',') + ')' +
    (!source && t.withoutRowid ? ' WITHOUT ROWID;' : ';')
}

function insert(t, row) {
  return 'INSERT INTO ' + quote(t.name) + ' VALUES(' + row.join(',') + ');'
}

export function setup(tables) {
  return tables.map(t => ddl(t) + t.rows.map(row => insert(t, row)).join('')).join('')
}

const headerLength = t => 3 + t.collations.length + Buffer.byteLength(t.name)

// One row per recording fixes image order independently of Session hash
// buckets. Drop repeated headers, without interpreting any cell bytes.
export function image(tables) {
  return database(tables.map(t => ddl(t, true)).join(''), db => {
    const chunks = []
    for (const t of tables) {
      const n = headerLength(t)
      if (!t.rows.length) {
        const dummy = transaction(db, insert(t, t.collations.map(() => '0'))).t
        chunks.push(dummy.subarray(0, n))
      }
      t.rows.forEach((row, i) => {
        const bytes = transaction(db, insert(t, row)).t
        assert(bytes.length > n, 'empty image row')
        chunks.push(i === 0 ? bytes : bytes.subarray(n))
      })
    }
    return Buffer.concat(chunks)
  })
}

export function step(t, before, after) {
  return { name: t.name, before, after }
}

function record(t, change, patch) {
  const { before, after } = change
  const op = !before ? 'Insert' : !after ? 'Delete' : 'Update'
  let sql
  if (!before) sql = insert(t, after)
  else if (!after) sql = 'DELETE FROM ' + quote(t.name)
  else {
    const writes = []
    after.forEach((v, i) => {
      if (v === before[i]) return
      assert(!t.pk.includes(i), 'unexpected key change in recording')
      writes.push(col(i) + '=' + v)
    })
    assert(writes.length, 'empty UPDATE')
    sql = 'UPDATE ' + quote(t.name) + ' SET ' + writes.join(',')
  }
  const source = ddl(t, true) + (before ? insert(t, before) : '')
  const pair = capture(source, sql)
  const packet = Buffer.from(patch ? pair.p : pair.t)
  assert(packet.length > headerLength(t), 'unrecorded change')
  return { op, packet }
}

export function materialize({ tables, changes, filters, actions, patch }) {
  let table = -1, row = -1, last = null
  const packets = []
  const steps = []
  for (const change of changes) {
    const name = change.name
    if (change.empty) {
      const empty = tables.find(t => t.name === change.empty)
      const pair = capture(ddl(empty, true), insert(empty, empty.collations.map(() => '0')))
      packets.push((patch ? pair.p : pair.t).subarray(0, headerLength(empty)))
      table++
      last = null
    }
    const original = tables.find(t => t.name === name.toLowerCase())
    const t = { ...original, name }
    const { packet, op } = record(t, change, patch)
    const join = change.join && last === name
    if (join) row++
    else { table++; row = 0 }
    last = name
    packets.push(join ? packet.subarray(headerLength(t)) : packet)
    steps.push({ name, op, packet, table, row, mismatch: change.mismatch, fault: change.fault })
  }
  return { setup: setup(tables), base: image(tables), rules: tables, patch,
    packet: Buffer.concat(packets), steps, filters, actions }
}

// Vary physical positions independently from declaration order, including
// late rowid aliases and compact multi-column deletes.
function shuffle(t, changes, rng) {
  const order = t.collations.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng(i + 1)
    const temp = order[i]
    order[i] = order[j]
    order[j] = temp
  }
  const relocate = i => order.indexOf(i)
  const permute = row => row && order.map(i => row[i])
  t.pk = t.pk.map(relocate)
  t.notNull = t.notNull.map(relocate)
  t.collations = permute(t.collations)
  t.rows = t.rows.map(permute)
  for (const c of changes) {
    if (c.name.toLowerCase() !== t.name) continue
    c.before = permute(c.before)
    c.after = permute(c.after)
    if (c.mismatch !== undefined) c.mismatch = relocate(c.mismatch)
    if (c.fault !== undefined) c.fault = relocate(c.fault)
  }
}

// The primary key is at physical column zero, or at columns 3 then 0.
// Numeric and text equivalence are tested without JS type coercion.
function equivalentKeys(layer, suffix, n) {
  if (layer < 4) {
    const key = "'a" + suffix + "'"
    return [key, [key, "'A" + suffix + "'", "'a" + suffix + "   '",
      "'-a--" + suffix + "-'"][layer]]
  }
  const pairs = [
    ['1', '1.0'], ['-0.0', '0.0'], ['-9223372036854775808', '-9223372036854775808.0'],
    ['9007199254740993', '9007199254740993'], ['4.25', '4.25'],
    ['9223372036854775806', '9223372036854775806']
  ]
  if (layer === 5) {
    pairs[1] = ['0', '-0.0']
    pairs[2][1] = pairs[2][0]
    pairs[4] = ['-7', '-7.0']
  }
  return pairs[n % pairs.length]
}

export function plan(seed, index) {
  const rng = random(seed, index)
  const layer = index % strata.length, n = Math.floor(index / strata.length)
  const patch = Boolean(n & 1), pair = n >> 1
  const rowid = layer === 5, composite = !rowid && Boolean(pair & 1)
  const suffix = hex(rng, 5 + rng(5))
  const [a, alias] = equivalentKeys(layer, suffix, pair)
  const b = layer < 4 ? "'b" + suffix + "'" : '9223372036854775807'
  const missing = layer === 4 && a === '9007199254740993' ? '9007199254740992.0' : '8'
  let old = "'note" + suffix + "'"
  let equivalent = [old, "'NOTE" + suffix + "'", "'note" + suffix + " '",
    "'-n-ote" + suffix + "'", old, old][layer]
  if (rng(5) === 0) {
    old = '1'
    equivalent = '1.0'
  } else if (layer === 1 && rng(3) === 0) {
    old = "CAST(x'410078' AS TEXT)"
    equivalent = "CAST(x'610079' AS TEXT)"
  }
  // The numeric prefix key compares before text, but its leading declared
  // BLOB key compares last. Physical and declared order are distinguishable.
  const component = prefix => composite ? ["x'" + prefix + hex(rng, 2) + "'"] : []
  const tail = component('00')
  const first = [a, old, value(rng), ...tail]
  const other = [b, "'other'", value(rng), ...component('01')]
  const t = table('t', first.length, [first, other], {
    rule: layer < 4 ? layer : 0, pk: composite ? [3, 0] : [0],
    withoutRowid: composite && Boolean(pair & 2),
    integerPk: rowid, notNull: rowid ? [1] : []
  })
  const u = table('u', 3, [['1', "'secondary'", value(rng)]])
  const changes = []
  function add(change) {
    if (rng(4) === 0) change.name = change.name.toUpperCase()
    change.join = Boolean(rng(2))
    if (rng(5) === 0) change.empty = pick(rng, ['t', 'u'])
    changes.push(change)
  }
  // A real prefix is written before any failure. The next sparse UPDATE
  // reads that freshly inserted row. U separates two filter segments of T.
  const fresh = ['7', "'prefix'", value(rng), ...component('02')]
  const written = fresh.with(1, "'written'")
  if (rng(2)) written[2] = "'touched'"
  add(step(t, null, fresh))
  add(step(t, fresh, written))
  add(step(u, null, ['2', "'shared'", value(rng)]))
  if (rng(2)) add(step(u, u.rows[0], u.rows[0].with(1, "'extra'")))
  const locate = [alias, equivalent, ...first.slice(2)]
  const updated = locate.with(1, "'actual'")
  const segment = step(t, locate, updated)
  add(segment)
  const mismatch = 1 + rng(2)
  const stale = updated.with(mismatch, "'stale'")
  const bad = { ...step(t, stale, rng(2) ? stale.with(mismatch, "'retry'") : null), mismatch }
  const absent = [missing, "'absent'", value(rng), ...tail]
  const miss = step(t, absent, rng(2) ? absent.with(1, "'missing'") : null)
  const duplicate = step(t, null, other.with(1, "'replacement'"))
  const replaceSpelling = step(t, null, updated.with(1, "'spelling'"))
  const remove = step(t, written, null)
  const focus = pair % 8
  switch (focus) {
    case 0: add(duplicate); add(bad); add(miss); break
    case 1: add(bad); add(duplicate); add(miss); break
    case 2: add(miss); add(replaceSpelling); break
    case 3: if (!rowid) add(replaceSpelling); break
    case 4: add(remove); add(step(t, other, null)); break
    case 5: add(duplicate); add(miss); add(bad); break
    case 6: add(bad); add(remove); add(miss); break
    case 7: {
      for (let i = 1 + rng(4); i > 0; i--) add({ ...pick(rng, [duplicate, miss, replaceSpelling]) })
      break
    }
  }
  // Equivalent domain by construction. Only one NOT NULL violation, always
  // last, on a fresh key or a pristine row with matching old values. A
  // deferred retry cannot cross an operation or nest inside a replacement.
  if (rowid && (focus === 3 || rng(3) === 0)) {
    const fault = focus === 3 && rng(2) ? step(t, other, other.with(1, 'NULL'))
      : step(t, null, ['9', 'NULL', value(rng)])
    // The retry iterator uses the initial filter spelling of this segment.
    changes.push({ ...fault, name: segment.name, fault: 1, join: Boolean(rng(2)) })
  }
  shuffle(t, changes, rng)
  const filters = [true, Boolean(rng(2)), true]
  const mode = Math.floor(pair / 8) % 4
  const actions = list(6, i => i || mode === 3 ? rng(3) : mode)
  return { layer, tables: [t, u], changes, filters, actions, patch }
}
