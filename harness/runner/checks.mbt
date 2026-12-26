///|
/// Collect events only in the oracle so it can compare both the semantic
/// records and the exact boundaries. A missing size pattern means 1 B chunks.
fn chunked(
  input : BytesView,
  sizes : BytesView,
  mode : @cs.DecodeMode,
  limits : @cs.Limits,
) -> Array[@cs.StreamEvent] raise @cs.SessionError {
  let stream = @cs.StreamDecoder::new(mode~, limits~)
  let events = []
  let mut at = 0
  let mut step = 0
  while at < input.length() {
    let n = if sizes.is_empty() {
      1
    } else {
      sizes[step % sizes.length()].to_int() + 1
    }
    let end = at + n.min(input.length() - at)
    for event in stream.push(input[at:end]) {
      events.push(event)
    }
    at = end
    step += 1
  }
  for event in stream.finish() {
    events.push(event)
  }
  events
}

///|
fn same_fault(a : @cs.SessionError, b : @cs.SessionError) -> Bool {
  a.code() == b.code() &&
  a.offset() == b.offset() &&
  a.table_index() == b.table_index() &&
  a.change_index() == b.change_index() &&
  a.column_index() == b.column_index() &&
  a.offset().map(n => n.to_int64()) == b.stream_offset()
}

///|
fn check_success(
  input : BytesView,
  batch : @cs.Batch,
  s : @cs.Summary,
  records : Array[@cs.StreamEvent],
  mode : @cs.DecodeMode,
  limits : @cs.Limits,
) -> Unit raise @cs.SessionError {
  let mut index = 0
  let mut ti = -1
  let mut ri = 0
  let mut rows = 0
  let mut last = -1L
  let visited = @cs.visit(
    input,
    event => {
      guard index < records.length() && records[index] == event else {
        abort("event mismatch")
      }
      index += 1
      let offset = match event {
        TableHeader(offset~, table~, format~) => {
          ti += 1
          ri = 0
          let t = batch.tables[ti]
          guard t.raw_name == table.raw_name &&
            t.pk == table.pk &&
            table.changes.is_empty() &&
            batch.format == format else {
            abort("header mismatch")
          }
          offset
        }
        Row(change~, offset~) => {
          guard change == batch.tables[ti].changes[ri] else {
            abort("row mismatch")
          }
          ri += 1
          rows += 1
          offset
        }
        End(offset~) => {
          guard offset == input.length().to_int64() else {
            abort("end mismatch")
          }
          offset
        }
      }
      guard offset > last else { abort("unordered event offsets") }
      last = offset
      true
    },
    mode~,
    limits~,
  )
  guard visited &&
    records.length() == index &&
    ti + 1 == batch.tables.length() &&
    s.changes == rows &&
    rows == batch.tables.fold(init=0, (n, t) => n + t.changes.length()) &&
    s.wire_bytes == input.length() else {
    abort("missing records")
  }
  let canonical = batch.encode()
  let again = @cs.decode(canonical, format=batch.format, mode~, limits~)
  guard batch == again && canonical == again.encode() else {
    abort("non-idempotent canonicalization")
  }
  if batch.format == Changeset {
    guard batch.invert().invert() == batch else { abort("double inversion") }
    guard batch.to_patchset().encode().length() == s.patch_bytes else {
      abort("wrong projection cost")
    }
  }
}

///|
/// An expected rejection is a normal result. A disagreement always fails
/// the run, including agreement on code but not the exact byte or column.
pub fn probe(
  input : BytesView,
  sizes : BytesView,
  strict : Bool,
  max_bytes : Int32,
  max_columns : Int32,
  max_cells : Int32,
  max_tables : Int32,
) -> String {
  let mode : @cs.DecodeMode = if strict { Strict } else { Compatible }
  let limits = @cs.Limits::new(
    max_bytes~,
    max_columns~,
    max_cells~,
    max_tables~,
  )
  let parsed = Ok(@cs.decode(input, mode~, limits~)) catch { e => Err(e) }
  let summary = Ok(@cs.summarize(input, mode~, limits~)) catch { e => Err(e) }
  let split = Ok(chunked(input, sizes, mode, limits)) catch { e => Err(e) }
  match (parsed, summary, split) {
    (Err(a), Err(b), Err(c)) => {
      guard a == b && same_fault(a, c) else {
        abort("different diagnostics: \{a}, \{b}, \{c}")
      }
      let response : Json = {
        "ok": false,
        "code": Show::to_string(a.code()),
        "offset": a.offset().unwrap_or(-1),
        "table": a.table_index().unwrap_or(-1),
        "row": a.change_index().unwrap_or(-1),
        "column": a.column_index().unwrap_or(-1),
      }
      response.stringify()
    }
    (Ok(batch), Ok(s), Ok(events)) => {
      check_success(input, batch, s, events, mode, limits) catch {
        e => abort("accepted input failed to transform: \{e}")
      }
      let response : Json = {
        "ok": true,
        "changes": s.changes,
        "events": events.length(),
        "size": s.wire_bytes,
      }
      response.stringify()
    }
    _ => abort("decode, summary and stream acceptance differ")
  }
}
