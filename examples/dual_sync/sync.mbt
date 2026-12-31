///|
/// The JS side produces tagged cells from SQLite storage classes. Passing
/// these values through JSON numbers would lose both Int64 and REAL bits.
fn cell(parts : Array[String]) -> @cs.Cell raise {
  match parts {
    ["n"] => Null
    ["i", n] => Integer(@string.parse_int64(n, radix=10))
    ["r", bits] if bits.length() == 16 =>
      RealBits(@string.parse_uint64(bits, radix=16))
    ["t", hex] => Text(@hex.decode(hex))
    ["b", hex] => Blob(@hex.decode(hex))
    _ => fail("Invalid storage cell")
  }
}

///|
fn table_image(value : Json) -> @cs.TableImage raise {
  let (name, pk, rules, not_null, integer_pk, rows) : (
    String,
    String,
    Array[String],
    Array[Int32],
    Bool,
    Array[Array[Array[String]]],
  ) = @json.from_json(value)
  let table = @cs.Table::from_raw(@hex.decode(name), pk=@hex.decode(pk))
  guard rules.length() == table.column_count() else {
    fail("Missing column collation")
  }
  let collations = rules.mapi((i, name) => {
    let rule = match name {
      "NOCASE" => @cs.Collation::nocase()
      "BINARY" => @cs.Collation::binary()
      "RTRIM" => @cs.Collation::rtrim()
      _ => fail("Unexpected collation")
    }
    (i, rule)
  })
  @cs.TableImage::new(
    table,
    rows=rows.map(row => row.map(cell)),
    collations~,
    not_null~,
    integer_pk~,
  )
}

///|
fn snapshot(text : String) -> @cs.Snapshot raise {
  let (version, tables) : (Int32, Array[Json]) = @json.from_json(
    @json.parse(text),
  )
  guard version == 1 else { fail("Unexpected snapshot version") }
  @cs.Snapshot::new(tables.map(table_image))
}

///|
/// For the labels table, DELETE and compact PatchDelete both start with
/// [label, id] in physical order, even though PRIMARY KEY is (id, label).
fn replacements(delta : @cs.Batch) -> Int32 {
  let mut found = 0
  for table in delta.tables {
    guard table.raw_name == b"labels" else { continue }
    for i, change in table.changes {
      let before = match change.op {
        Delete(row) | PatchDelete(row) => row
        _ => continue
      }
      guard i + 1 < table.changes.length() &&
        table.changes[i + 1].op is Insert(after) &&
        before[0] is Text(a) &&
        after[0] is Text(b) else {
        continue
      }
      if a != b &&
        @cs.Collation::nocase().compare(a, b) == 0 &&
        before[1].compare_storage(after[1]) == 0 {
        found += 1
      }
    }
  }
  found
}

///|
/// Compare policies on notes alone. A schema-free merge cannot identify
/// the two labels as one key under NOCASE.
fn compare_preferences(
  base : @cs.Snapshot,
  lhs : @cs.Batch,
  rhs : @cs.Batch,
  merged : @cs.Batch,
) -> Int32 raise {
  let notes = fn(t : @cs.Table) { t.raw_name == b"notes" }
  let left = lhs.filter_tables(notes)
  let right = rhs.filter_tables(notes)
  let conflicts = @cs.analyze_conflicts(left, right).conflicts
  if !conflicts.is_empty() {
    let mixed = base.apply(merged.filter_tables(notes)).snapshot
    for policy in [@cs.PreferLocal, @cs.PreferRemote] {
      let global = @cs.merge_three_way(left, right, policy~)
      guard base.apply(global.batch).snapshot != mixed else {
        fail("Global preference unexpectedly reproduces the mixed result")
      }
    }
  }
  conflicts.length()
}

///|
fn make_plan(
  base : @cs.Snapshot,
  left_state : @cs.Snapshot,
  right_state : @cs.Snapshot,
  lhs : @cs.Batch,
  rhs : @cs.Batch,
) -> Bytes raise {
  guard base.apply(lhs).snapshot == left_state &&
    base.apply(rhs).snapshot == right_state else {
    fail("Session replay disagrees with a file read from SQLite")
  }
  let choices : Array[Json] = []
  let result = base.reconcile(lhs, rhs, decide=(name, item) => {
    let choice : @cs.Decision = match (name, item.kind, item.column_index) {
      (b"notes", UpdateUpdateColumn, Some(1)) => Local
      (b"notes", UpdateUpdateColumn, Some(3)) => Remote
      (b"labels", UpdateUpdateColumn, Some(2)) => KeepBase
      (b"labels", InsertInsert, None) => Remote
      _ => Pending
    }
    choices.push({
      "table": @utf8.decode(name),
      "kind": Show::to_string(item.kind),
      "column": item.column_index.map_or(Json::null(), n => Json::Json(n)),
      "decision": Show::to_string(choice),
    })
    choice
  })
  guard result.local_state == left_state && result.remote_state == right_state else {
    fail("Strict branch replay disagrees with ordinary replay")
  }
  guard result.pending == 0 && result.from_base is Some(from_base) else {
    fail("Unresolved decisions: do not distribute a preview")
  }
  let target = result.preview
  let format = lhs.format
  let from_local = @cs.diff_tables(left_state, target, format~)
  let from_remote = @cs.diff_tables(right_state, target, format~)
  let summary : Json = {
    "choices": choices,
    "conflicts": result.report.conflicts.length(),
    "notesGlobalConflicts": compare_preferences(base, lhs, rhs, from_base),
    "localReplacements": replacements(from_local),
  }
  // Preserve packet bytes, including an empty packet. The format is carried
  // by the caller independently of this length-delimited transport.
  let out = @buffer.Buffer()
  out.write_byte(0)
  for
    (start, packet) in [
      (base, from_base),
      (left_state, from_local),
      (right_state, from_remote),
    ] {
    let encoded = packet.encode()
    let decoded = @cs.decode(encoded, format~)
    guard start.apply(decoded).snapshot == target else {
      fail("The packet did not reproduce the complete preview")
    }
    out.write_int_be(encoded.length())
    out.write_bytesview(encoded)
  }
  out.write_bytesview(@utf8.encode(summary.stringify()))
  out.to_bytes()
}

///|
#export_name("syncPlan")
pub fn sync_plan(
  base : String,
  left_state : String,
  right_state : String,
  lhs : Bytes,
  rhs : Bytes,
  patch : Bool,
) -> Bytes {
  let format : @cs.Format = if patch { Patchset } else { Changeset }
  make_plan(
    snapshot(base),
    snapshot(left_state),
    snapshot(right_state),
    @cs.decode(lhs, format~),
    @cs.decode(rhs, format~),
  ) catch {
    e => {
      let out = @buffer.Buffer()
      out.write_byte(1)
      out.write_bytesview(@utf8.encode(Show::to_string(e)))
      out.to_bytes()
    }
  }
}
