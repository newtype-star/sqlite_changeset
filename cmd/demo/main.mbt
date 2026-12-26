///|
/// A VM-free replay of a Session recording from SQLite 3.53.4:
/// UPDATE t SET v='B' WHERE id=1 (the previous value was 'A').
let packet : Bytes = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"

///|
fn transaction(op : @cs.Op) -> @cs.Batch raise @cs.SessionError {
  let t = @cs.Table::new("t", column_count=3, pk_order=[0], changes=[
    { indirect: false, op, },
  ])
  @cs.Batch::new(Changeset, [t])
}

///|
fn main {
  let batch = @cs.decode(packet)
  let summary = @cs.summarize(packet)
  println(
    "Detected \{summary.format} for table \{summary.tables[0].name_lossy()}",
  )
  let patch = batch.to_patchset().encode()
  println(
    "\{summary.wire_bytes} B -> \{summary.patch_bytes} B | save \{summary.wire_bytes - summary.patch_bytes} B | drop \{summary.dropped_old_values} old value",
  )
  println("patch   \{@hex.encode(patch)}")
  println("inverse \{@hex.encode(batch.invert().encode())}")
  let stream = @cs.StreamDecoder::new()
  for i in 0..<packet.length() {
    for item in stream.push(packet[i:i + 1]) {
      match item {
        TableHeader(table~, offset~, ..) =>
          println(
            "1 B chunks | header @\{offset} (\{table.column_count()} columns)",
          )
        Row(change~, offset~) =>
          println("1 B chunks | row @\{offset} \{change.op}")
        End(..) => ()
      }
    }
  }
  for item in stream.finish() {
    if item is End(offset~) {
      println("1 B chunks | end @\{offset}")
    }
  }
  let group = @cs.Changegroup::new()
  group.add_batch(
    transaction(Insert([Integer(1), Text(b"A"), Blob(b"\x00\x7f")])),
  )
  group.add_bytes(packet)
  group.add_batch(
    transaction(Delete([Integer(1), Text(b"B"), Blob(b"\x00\x7f")])),
  )
  println(
    "INSERT + UPDATE + DELETE | \{group.stats().input_changes} -> \{group.stats().output_changes} rows, \{group.stats().cancellations} cancellation",
  )
  let other_column = transaction(
    Update(old=[Integer(1), Undefined, Blob(b"\x00\x7f")], new=[
      Undefined,
      Undefined,
      Blob(b"\xff"),
    ]),
  )
  let merged = @cs.merge_three_way(batch, other_column, policy=AbortOnConflict)
  println("Independent columns | \{merged.report.resolved[0].kind}")
  println("merged  \{@hex.encode(merged.batch.encode())}")
  let same_column = transaction(
    Update(old=[Integer(1), Text(b"A"), Undefined], new=[
      Undefined,
      Text(b"C"),
      Undefined,
    ]),
  )
  let conflict = @cs.analyze_conflicts(batch, same_column).conflicts[0]
  println(
    "Same column | \{conflict.kind} at column \{conflict.column_index.unwrap_or(-1)}",
  )
}
