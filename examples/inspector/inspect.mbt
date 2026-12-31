///|
/// Additional limits for live preview and the browser's table layout.
fn budget(inputs : Int32) -> @cs.Limits {
  @cs.Limits::new(
    max_bytes=65536 * inputs,
    max_tables=32 * inputs,
    max_columns=64,
    max_cells=2048 * inputs,
  )
}

///|
/// JSON null marks an absent slot. Even SQL NULL has a display string.
/// Keep Int64 out of the JavaScript number conversion path.
fn cell(value : @cs.Cell) -> Json {
  match value {
    Undefined => Json::null()
    Null => Json::string("NULL")
    Integer(n) => Json::string(n.to_string())
    RealBits(bits) => {
      let real = bits.reinterpret_as_double()
      if bits == 0x8000_0000_0000_0000UL {
        Json::string("REAL -0.0")
      } else if real.is_nan() {
        Json::string("REAL NaN (0x\{bits.to_string(radix=16)})")
      } else {
        Json::string("REAL \{real}")
      }
    }
    Blob(bytes) => Json::string("x'\{@hex.encode(bytes)}'")
    Text(bytes) =>
      match value.as_string() {
        Some(text) => Json::string(Json::string(text).stringify())
        None => Json::string("TEXT x'\{@hex.encode(bytes)}'")
      }
  }
}

///|
/// Normalized key replacements occupy two records. Check every key component
/// before pairing them, while Int64 and REAL bits are still available.
fn compare_cell(a : @cs.Cell, b : @cs.Cell, rule : @cs.Collation) -> Int32 {
  match (a, b) {
    (Text(x), Text(y)) => rule.compare(x, y)
    _ => a.compare_storage(b)
  }
}

///|
fn replacement(
  table : @cs.Table,
  before : Array[@cs.Cell],
  i : Int32,
  rules? : Array[@cs.Collation],
) -> Bool {
  guard i + 1 < table.changes.length() else { return false }
  guard table.changes[i + 1].op is Insert(after) else { return false }
  let mut changed = false
  for col in table.pk_columns() {
    let rule = match rules {
      None => @cs.Collation::binary()
      Some(rules) => rules[col]
    }
    if compare_cell(before[col], after[col], rule) != 0 {
      return false
    }
    if before[col] != after[col] {
      changed = true
    }
  }
  changed
}

///|
fn row(table : @cs.Table, i : Int32, change : @cs.Change) -> Json {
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
  let deleted = change.op is (Delete(_) | PatchDelete(_))
  {
    "op": op,
    "replacement": deleted && replacement(table, before, i),
    "indirect": change.indirect,
    "before": before.map(cell),
    "after": after.map(cell),
  }
}

///|
fn table_name(table : @cs.Table) -> String {
  match table.name_utf8() {
    Some(text) => Json::string(text).stringify()
    None => "x'\{@hex.encode(table.raw_name)}'"
  }
}

///|
fn tables(batch : @cs.Batch) -> Array[Json] {
  batch.tables.map(table => {
    "name": table_name(table),
    "pk": table.pk.to_array().map(byte => byte.to_int()),
    "rows": table.changes.mapi((i, change) => row(table, i, change)),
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
fn format_hint(hint : String) -> @cs.Format? raise Failure {
  match hint {
    "auto" => None
    "T" => Some(Changeset)
    "P" => Some(Patchset)
    _ => raise Failure("Unknown Session format.")
  }
}

///|
fn preview(
  bytes : Bytes,
  format? : @cs.Format,
  scale~ : Int32 = 1,
) -> (@cs.Batch, @cs.Summary) raise {
  let limits = budget(scale)
  let s = @cs.summarize(bytes, format?, limits~)
  if s.changes > 128 * scale {
    raise Failure("Preview limit exceeded (\{128 * scale} changes per input).")
  }
  (@cs.decode(bytes, format?, limits~), s)
}

///|
fn inspect_bytes(bytes : Bytes, hint : String, paired : Bool) -> Json raise {
  let (batch, s) = preview(
    bytes,
    format?=format_hint(hint),
    scale=if paired { 1 } else { 2 },
  )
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
  inspect_input(bytes, "auto", false)
}

///|
#export_name("inspectInput")
pub fn inspect_input(bytes : Bytes, hint : String, paired : Bool) -> String {
  let response : Json = inspect_bytes(bytes, hint, paired) catch {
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
  {
    "format": if batch.format == Changeset {
      "changeset"
    } else {
      "patchset"
    },
    "tables": tables(batch),
    "hex": @hex.encode(batch.encode()),
  }
}

///|
fn combine(
  first : Bytes,
  second : Bytes,
  mode : String,
  hint : String,
) -> Json raise {
  let format = match format_hint(hint) {
    None if first.is_empty() => @cs.detect_format(second)
    other => other
  }
  let (ours, _) = preview(first, format?)
  let (remote, _) = preview(second, format=ours.format)
  let limits = budget(2)
  let left = @cs.Changegroup::new(limits~)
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
  let right = @cs.Changegroup::new(limits~)
  right.add_batch(remote)
  let lhs = left.output()
  let rhs = right.output()
  let mut blocked : @cs.ConflictReport? = None
  let on_conflict = fn(report : @cs.ConflictReport) { blocked = Some(report) }
  let (report, result) = try {
    let merged = @cs.merge_three_way(lhs, rhs, policy~, limits~, on_conflict~)
    (merged.report, output(merged.batch))
  } catch {
    e => {
      guard blocked is Some(report) else { raise e }
      (report, Json::object({ "error": Show::to_string(e) }))
    }
  }
  {
    "local": tables(lhs),
    "remote": tables(rhs),
    "conflicts": report.conflicts.map(decision),
    "resolved": report.resolved.map(decision),
    "result": result,
  }
}

///|
#export_name("combineSessions")
pub fn combine_sessions(first : Bytes, second : Bytes, mode : String) -> String {
  combine_inputs(first, second, mode, "auto")
}

///|
#export_name("combineInputs")
pub fn combine_inputs(
  first : Bytes,
  second : Bytes,
  mode : String,
  hint : String,
) -> String {
  let response : Json = combine(first, second, mode, hint) catch {
    e => { "error": Show::to_string(e) }
  }
  response.stringify()
}
