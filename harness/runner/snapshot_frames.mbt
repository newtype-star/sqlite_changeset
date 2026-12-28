///|
/// Nested framing and signed budget words are private to the test driver.
/// Session packets and images always go through the library's decoder.
fn parts(data : BytesView) -> Array[BytesView] {
  let items = []
  let mut at = 0
  while at < data.length() {
    let n = length_at(data, at)
    at += 4
    items.push(data[at:at + n])
    at += n
  }
  items
}

///|
fn quota(settings : BytesView, start : Int32) -> @cs.Limits {
  @cs.Limits::new(
    max_bytes=word_at(settings, start),
    max_columns=word_at(settings, start + 4),
    max_cells=word_at(settings, start + 8),
    max_tables=word_at(settings, start + 12),
  )
}

///|
/// Only the comparator ID travels over the wire. Return the full signed
/// range for negative results to exercise sign normalization on each target.
fn dashless(a : BytesView, b : BytesView) -> Int32 {
  fn strip(s : BytesView) -> BytesView {
    Bytes::from_iter(s.iter().filter(x => x != b'-'))[:]
  }
  let order = strip(a).lexical_compare(strip(b))
  if order < 0 {
    -2147483648
  } else {
    order
  }
}

///|
/// An instance is shared by both images. The last three IDs intentionally
/// violate reflexivity, antisymmetry and transitivity, respectively.
let comparisons : Array[@cs.Collation] = [
  @cs.Collation::binary(),
  @cs.Collation::nocase(),
  @cs.Collation::rtrim(),
  @cs.Collation::custom(dashless),
  @cs.Collation::custom((_, _) => -1),
  @cs.Collation::custom((a, b) => if a == b { 0 } else { 1 }),
  @cs.Collation::custom((a, b) => {
    if a.equal_to_bytes(b"a") && b.equal_to_bytes(b"c") {
      1
    } else if a.equal_to_bytes(b"c") && b.equal_to_bytes(b"a") {
      -1
    } else {
      a.lexical_compare(b)
    }
  }),
]

///|
fn read_packet(
  bytes : BytesView,
  format : @cs.Format,
  limits : @cs.Limits,
) -> @cs.Batch raise @cs.ReplayError {
  @cs.decode(bytes, format~, limits~) catch {
    e => raise @cs.Invalid(e)
  }
}

///|
fn read_image(
  bytes : BytesView,
  rules : BytesView,
  settings : BytesView,
  start : Int32,
) -> @cs.Snapshot raise @cs.ReplayError {
  let tables = read_packet(bytes, Changeset, @cs.Limits::unlimited()).tables
  let metadata = parts(rules)
  guard metadata.is_empty() || metadata.length() == tables.length() else {
    abort("wrong number of table descriptors")
  }
  let images = tables.mapi((i, table) => {
    let rows = table.changes.map(change => {
      guard change.op is Insert(values) else { abort("expected INSERT image") }
      values
    })
    let header : @cs.Table = { ..table, changes: [], }
    let collations = []
    let not_null = []
    let mut integer_pk = false
    if !metadata.is_empty() {
      integer_pk = metadata[i][0] == 1
      guard parts(metadata[i][1:]) is [ids, required] else {
        abort("bad table descriptor")
      }
      for col, id in ids {
        collations.push((col, comparisons[id.to_int()]))
      }
      for offset = 0; offset < required.length(); offset = offset + 4 {
        not_null.push(word_at(required, offset))
      }
    }
    @cs.TableImage::new(header, rows~, collations~, not_null~, integer_pk~)
  })
  @cs.Snapshot::new(
    images,
    limits=quota(settings, start),
    max_rows=word_at(settings, start + 16),
  )
}

///|
/// Results and event rows are library-generated valid models. A malformed
/// encoding must fail the check, never masquerade as a replay rejection.
fn wire(batch : @cs.Batch) -> Bytes {
  batch.encode() catch {
    e => abort(Show::to_string(e))
  }
}

///|
fn image(snapshot : @cs.Snapshot, metadata? : Array[Json]) -> Bytes {
  let tables = snapshot
    .tables()
    .map(t => {
      if metadata is Some(schema) {
        schema.push({
          "integerPk": t.integer_pk,
          "notNull": t.not_null,
          "collations": t.collations.map(pair => {
            guard comparisons.search(pair.1) is Some(id) else {
              abort("unrecognized collation identity")
            }
            [pair.0, id]
          }),
        })
      }
      let changes : Array[@cs.Change] = t.rows.map(row => {
        indirect: false,
        op: Insert(row),
      })
      { ..t.header, changes, }
    })
  wire(@cs.Batch::new(Changeset, tables))
}

///|
/// Match the public error type exhaustively, including physical column
/// positions. Never infer an error or count by parsing its display string.
fn replay_failure(error : @cs.ReplayError) -> Json {
  match error {
    Invalid(e) =>
      {
        "kind": "Invalid",
        "code": Show::to_string(e.code()),
        "offset": index(e.offset()),
        "table": index(e.table_index()),
        "row": index(e.change_index()),
        "column": index(e.column_index()),
      }
    InvalidRowLimit(n) => { "kind": "InvalidRowLimit", "limit": n }
    RowLimit(limit~, observed~) =>
      { "kind": "RowLimit", "limit": limit, "observed": observed }
    DuplicateKey(table_index~, change_index~) =>
      { "kind": "DuplicateKey", "table": table_index, "row": change_index }
    InvalidCollation(table_index~, column_index~) =>
      {
        "kind": "InvalidCollation",
        "table": table_index,
        "column": column_index,
      }
    UnsupportedNumber(table_index~, change_index~, column_index~)
    | OldMismatch(table_index~, change_index~, column_index~) =>
      {
        "kind": if error is OldMismatch(..) {
          "OldMismatch"
        } else {
          "UnsupportedNumber"
        },
        "table": table_index,
        "row": change_index,
        "column": column_index,
      }
    KeyOnlyUpdate(format~, table_index~, change_index~) =>
      {
        "kind": "KeyOnlyUpdate",
        "format": Show::to_string(format),
        "table": table_index,
        "row": change_index,
      }
    Aborted(kind~, table_index~, change_index~, column_index~) =>
      {
        "kind": "Aborted",
        "reason": Show::to_string(kind),
        "table": table_index,
        "row": change_index,
        "column": index(column_index),
      }
    InvalidAction(kind~, table_index~, change_index~) =>
      {
        "kind": "InvalidAction",
        "reason": Show::to_string(kind),
        "table": table_index,
        "row": change_index,
        "column": Json::null(),
      }
    CallbackFailed(table_index~, change_index~, column_index~) =>
      {
        "kind": "CallbackFailed",
        "table": table_index,
        "row": index(change_index),
        "column": index(column_index),
      }
    OnBranch(remote~, cause~) =>
      { "kind": "OnBranch", "remote": remote, "cause": replay_failure(cause) }
  }
}

///|
priv struct Trace {
  events : Array[Json]
  rows : Array[Bytes]
  patch : Bool
}

///|
/// Metadata and row frames are separate, so a callback never converts a REAL,
/// an Int64, or even a malformed UTF-8 value to a JavaScript scalar.
fn Trace::result(
  self : Trace,
  state? : @cs.Snapshot,
  output? : @cs.Batch,
  counts~ : Json = Json::null(),
  resolution? : @cs.Reconciliation,
  error? : @cs.ReplayError,
) -> Bytes {
  let report : Json = match resolution {
    None => Json::null()
    Some(r) =>
      {
        "conflicts": r.report.conflicts.map(decision),
        "resolved": r.report.resolved.map(decision),
      }
  }
  let metadata = []
  let contents = state.map(s => image(s, metadata~)).unwrap_or(b"")
  let info : Json = {
    "schema": metadata,
    "ok": error is None,
    "error": error.map(replay_failure).unwrap_or(Json::null()),
    "counts": counts,
    "trace": self.events,
    "report": report,
    "pending": index(resolution.map(r => r.pending)),
    "hasOutput": output is Some(_),
  }
  let out = @buffer.Buffer()
  out.write_byte(1)
  // On success, report the batch's actual format. In particular, an
  // incorrectly tagged zero-byte P cannot hide behind its expected tag.
  let format = output.map(b => b.format).unwrap_or(format_of(self.patch))
  out.write_byte(if format == Patchset { 1 } else { 0 })
  framed(out, @utf8.encode(info.stringify()))
  framed(out, contents)
  framed(out, output.map(wire).unwrap_or(b""))
  framed(out, resolution.map(r => image(r.local_state)).unwrap_or(b""))
  framed(out, resolution.map(r => image(r.remote_state)).unwrap_or(b""))
  framed(out, resolution.map(r => wire(r.local_diff)).unwrap_or(b""))
  framed(out, resolution.map(r => wire(r.remote_diff)).unwrap_or(b""))
  for row in self.rows {
    framed(out, row)
  }
  out.to_bytes()
}

///|
fn Trace::conflict(
  self : Trace,
  batch : @cs.Batch,
  event : @cs.ApplyConflict,
  code : Byte,
) -> @cs.ApplyAction raise Failure {
  let header = batch.tables[event.table_index]
  let incoming : @cs.Table = { ..header, changes: [event.incoming], }
  self.rows.push(wire(@cs.Batch::new(batch.format, [incoming])))
  let current = match event.current {
    Some(row) => {
      let record : @cs.Change = { indirect: false, op: Insert(row), }
      wire(@cs.Batch::new(Changeset, [{ ..header, changes: [record], }]))
    }
    None => b""
  }
  self.rows.push(current)
  let op = match event.incoming.op {
    Insert(_) => "Insert"
    Delete(_) => "Delete"
    Update(..) => "Update"
    PatchDelete(_) => "PatchDelete"
    PatchUpdate(_) => "PatchUpdate"
  }
  let action : @cs.ApplyAction = match code {
    0 => Omit
    1 => Replace
    _ => Abort
  }
  self.events.push({
    "kind": Show::to_string(event.kind),
    "action": if code == 255 {
      "raise"
    } else {
      Show::to_string(action)
    },
    "op": op,
    "table": event.table_index,
    "row": event.change_index,
    "column": index(event.column_index),
  })
  if code == 255 {
    raise Failure("on_conflict")
  }
  action
}

///|
fn Trace::run(
  self : Trace,
  op : Int32,
  fields : Array[BytesView],
  base : @cs.Snapshot,
) -> Bytes raise @cs.ReplayError {
  let settings = fields[0]
  let format = format_of(self.patch)
  let limits = quota(settings, 2)
  match op {
    7 => {
      let batch = read_packet(fields[7], format, limits)
      let mut segment = 0
      let mut conflict = 0
      let result = base.apply(
        batch,
        limits~,
        filter=name => {
          let code = fields[4].get(segment).unwrap_or(1)
          segment += 1
          self.events.push({
            "filter": @hex.encode(name),
            "selected": if code == 255 {
              Json::null()
            } else {
              Json::Json(code == 1)
            },
          })
          if code == 255 {
            raise Failure("filter")
          }
          code == 1
        },
        on_conflict=event => {
          let code = fields[5].get(conflict).unwrap_or(2)
          conflict += 1
          self.conflict(batch, event, code)
        },
      )
      self.result(state=result.snapshot, counts={
        "inserts": result.inserts,
        "updates": result.updates,
        "deletes": result.deletes,
        "omitted": result.omitted,
        "filtered": result.filtered,
        "replaced": result.replaced,
        "conflicts": result.conflicts,
      })
    }
    8 => {
      let target = read_image(fields[7], fields[3], settings, 42)
      self.result(state=target, output=base.diff(target, format~, limits~))
    }
    9 if settings[1] == 1 => {
      let delta = read_packet(fields[7], format, limits)
      self.result(output=base.invert(delta, limits~))
    }
    9 => {
      let group = @cs.Changegroup::with_schema(base, limits~)
      for i in 7..<fields.length() {
        group.add_bytes(fields[i], format~) catch {
          e => raise @cs.Invalid(e)
        }
      }
      let stats = group.stats()
      self.result(output=group.output(), counts={
        "inputBytes": stats.input_bytes,
        "inputTables": stats.input_tables,
        "inputCells": stats.input_cells,
        "inputChanges": stats.input_changes,
        "outputTables": stats.output_tables,
        "outputChanges": stats.output_changes,
        "cancellations": stats.cancellations,
      })
    }
    _ => {
      let lhs = read_packet(fields[7], format, limits)
      let rhs_format = if settings[1] == 2 {
        format_of(!self.patch)
      } else {
        format
      }
      let rhs = read_packet(fields[8], rhs_format, limits)
      let mut at = 0
      let resolution = base.reconcile(lhs, rhs, limits~, decide=(name, item) => {
        let code = fields[6].get(at).unwrap_or(0)
        at += 1
        let choice : @cs.Decision = match code {
          1 => Local
          2 => Remote
          3 => KeepBase
          _ => Pending
        }
        self.events.push({
          "name": @hex.encode(name),
          "item": decision(item),
          "choice": if code == 255 {
            "raise"
          } else {
            Show::to_string(choice)
          },
        })
        if code == 255 {
          raise Failure("decide")
        }
        choice
      })
      self.result(
        state=resolution.preview,
        output?=resolution.from_base,
        resolution~,
      )
    }
  }
}

///|
/// Version 1. The settings frame contains two flags and three 20-byte
/// budgets, for the operation, source and target. Then come the source T,
/// two metadata frames, filters, actions, choices, and one or more packets.
fn snapshot_command(op : Int32, data : BytesView, patch : Bool) -> Bytes {
  let fields = parts(data)
  guard fields.length() >= 8 && fields[0].length() == 62 && fields[0][0] == 1 else {
    abort("bad snapshot frame version or shape")
  }
  let mode = fields[0][1]
  let count = if op == 10 { 9 } else { 8 }
  guard (mode == 0 || (op == 9 && mode == 1) || (op == 10 && mode == 2)) &&
    ((op == 9 && mode == 0) || fields.length() == count) else {
    abort("unexpected snapshot mode or packet count")
  }
  let trace : Trace = { events: [], rows: [], patch, }
  let base = read_image(fields[1], fields[2], fields[0], 22) catch {
    e => return trace.result(error=e)
  }
  trace.run(op, fields, base) catch {
    e => trace.result(error=e, state=base)
  }
}
