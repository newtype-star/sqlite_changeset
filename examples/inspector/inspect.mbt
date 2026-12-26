///|
/// Additional limits for live preview and the browser's table layout.
let budget : @cs.Limits = @cs.Limits::new(
  max_bytes=65536,
  max_tables=32,
  max_columns=64,
  max_cells=2048,
)

///|
/// JSON null marks an absent slot. Even SQL NULL has a display string.
/// Keep Int64 out of the JavaScript number conversion path.
fn cell(value : @cs.Cell) -> Json {
  match value {
    Undefined => Json::null()
    Null => Json::string("NULL")
    Integer(n) => Json::string(n.to_string())
    RealBits(bits) => Json::string("REAL \{bits.reinterpret_as_double()}")
    Blob(bytes) => Json::string("x'\{@hex.encode(bytes)}'")
    Text(bytes) =>
      match value.as_string() {
        Some(text) => Json::string(Json::string(text).stringify())
        None => Json::string("TEXT x'\{@hex.encode(bytes)}'")
      }
  }
}

///|
fn row(table : @cs.Table, change : @cs.Change) -> Json {
  let (op, before, after) = match change.op {
    Insert(values) => ("INSERT", [], values)
    Delete(values) => ("DELETE", values, [])
    Update(old~, new~) => ("UPDATE", old, new)
    PatchUpdate(values) => ("UPDATE", [], values)
    PatchDelete(keys) => {
      // Restore the table columns for display. The wire row only has keys.
      let values = Array::make(table.pk.length(), @cs.Undefined)
      for i, col in table.pk_columns() {
        values[col] = keys[i]
      }
      ("DELETE", values, [])
    }
  }
  {
    "op": op,
    "indirect": change.indirect,
    "before": before.map(cell),
    "after": after.map(cell),
  }
}

///|
fn tables(batch : @cs.Batch) -> Array[Json] {
  batch.tables.map(table => {
    let name = match table.name_utf8() {
      Some(text) => Json::string(text).stringify()
      None => "x'\{@hex.encode(table.raw_name)}'"
    }
    {
      "name": name,
      "pk": table.pk.to_array().map(byte => byte.to_int()),
      "rows": table.changes.map(change => row(table, change)),
    }
  })
}

///|
fn warning(item : @cs.LintWarning) -> String {
  let text = StringBuilder()
  text.write_string("\{item.code} · group \{item.table_index}")
  if item.change_index is Some(i) {
    text.write_string(" · row \{i}")
  }
  if item.column_index is Some(i) {
    text.write_string(" · C\{i}")
  }
  if item.offset is Some(i) {
    text.write_string(" · byte \{i}")
  }
  text.to_string()
}

///|
fn inspect_bytes(bytes : Bytes) -> Json raise @cs.SessionError {
  let s = @cs.summarize(bytes, limits=budget)
  if s.changes > 128 {
    return { "error": "Preview limit exceeded (128 changes per input)." }
  }
  let batch = @cs.decode(bytes, limits=budget)
  let patch = match batch.format {
    Changeset => Json::string(@hex.encode(batch.to_patchset().encode()))
    Patchset => Json::null()
  }
  {
    "tables": tables(batch),
    "changes": s.changes,
    "inserts": s.inserts,
    "deletes": s.deletes,
    "updates": s.updates,
    "indirect": s.indirect,
    "bytes": s.wire_bytes,
    "patchBytes": s.patch_bytes,
    "dropped": s.dropped_old_values,
    "patch": patch,
    "warnings": batch.lint().map(warning),
  }
}

///|
#export_name("inspectSession")
pub fn inspect_session(bytes : Bytes) -> String {
  let response : Json = inspect_bytes(bytes) catch {
    e => { "error": Show::to_string(e) }
  }
  response.stringify()
}

///|
/// Option's default JSON representation wraps a supplied index in an array.
fn index(value : Int32?) -> Json {
  match value {
    Some(n) => Json::Json(n)
    None => Json::null()
  }
}

///|
fn decision(item : @cs.Conflict) -> Json {
  {
    "kind": Show::to_string(item.kind),
    "localTable": item.local_table_index,
    "remoteTable": item.remote_table_index,
    "localRow": index(item.local_change_index),
    "remoteRow": index(item.remote_change_index),
    "column": index(item.column_index),
  }
}

///|
fn output(batch : @cs.Batch) -> Json raise @cs.SessionError {
  { "tables": tables(batch), "hex": @hex.encode(batch.encode()) }
}

///|
fn combine(
  first : Bytes,
  second : Bytes,
  mode : String,
) -> Json raise @cs.SessionError {
  // Empty input has no format header. Use the other branch if available.
  let ours = if first.is_empty() {
    @cs.Batch::new(@cs.detect_format(second).unwrap_or(Changeset), [])
  } else {
    @cs.decode(first, limits=budget)
  }
  let remote = if second.is_empty() {
    @cs.Batch::new(ours.format, [])
  } else {
    @cs.decode(second, limits=budget)
  }
  let left = @cs.Changegroup::new()
  left.add_batch(ours)
  if mode == "sequence" {
    left.add_batch(remote)
    return { "result": output(left.output()) }
  }
  let policy : @cs.ConflictPolicy = match mode {
    "local" => PreferLocal
    "remote" => PreferRemote
    _ => AbortOnConflict
  }
  // Report coordinates address each branch after normalization.
  let right = @cs.Changegroup::new()
  right.add_batch(remote)
  let (report, result) = try {
    let merged = @cs.merge_three_way(ours, remote, policy~)
    (merged.report, output(merged.batch))
  } catch {
    e =>
      (
        @cs.analyze_conflicts(ours, remote),
        Json::object({ "error": Show::to_string(e) }),
      )
  }
  {
    "local": tables(left.output()),
    "remote": tables(right.output()),
    "conflicts": report.conflicts.map(decision),
    "resolved": report.resolved.map(decision),
    "result": result,
  }
}

///|
#export_name("combineSessions")
pub fn combine_sessions(first : Bytes, second : Bytes, mode : String) -> String {
  let response : Json = combine(first, second, mode) catch {
    e => { "error": Show::to_string(e) }
  }
  response.stringify()
}
