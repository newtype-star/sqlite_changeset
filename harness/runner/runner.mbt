///|
/// A zero status byte denotes a binary response. Errors contain only
/// SessionError text. Sizes and counters use unsigned big-endian u32s.
fn failure(err : @cs.SessionError) -> Bytes {
  let out = @buffer.Buffer()
  out.write_byte(1)
  out.write_bytesview(@utf8.encode(Show::to_string(err)))
  out.to_bytes()
}

///|
fn framed(out : @buffer.Buffer, value : Bytes) -> Unit {
  out.write_int_be(value.length())
  out.write_bytesview(value)
}

///|
fn format_of(patch : Bool) -> @cs.Format {
  if patch {
    Patchset
  } else {
    Changeset
  }
}

///|
fn codec_result(data : BytesView, patch : Bool) -> Bytes raise @cs.SessionError {
  let format = format_of(patch)
  let batch = @cs.decode(data, format~)
  let s = @cs.summarize(data, format~)
  let round = batch.encode()
  let out = @buffer.Buffer()
  out.write_byte(0)
  for
    n in [
      s.patch_bytes,
      s.dropped_old_values,
      s.changes,
      s.indirect,
      s.table_groups,
    ] {
    out.write_int_be(n)
  }
  framed(out, round)
  framed(out, if patch { round } else { batch.to_patchset().encode() })
  framed(out, if patch { b"" } else { batch.invert().encode() })
  out.to_bytes()
}

///|
pub fn codec(data : BytesView, patch : Bool) -> Bytes {
  codec_result(data, patch) catch {
    e => failure(e)
  }
}

///|
/// Only harness-generated frames reach this function.
pub fn length_at(data : BytesView, start : Int32) -> Int32 {
  guard start >= 0 && data.length() - start >= 4 else {
    abort("short harness frame")
  }
  let mut n = 0
  for i in 0..<4 {
    n = (n << 8) | data[start + i].to_int()
  }
  guard n >= 0 && n <= data.length() - start - 4 else {
    abort("bad harness length")
  }
  n
}

///|
fn group_result(
  packets : BytesView,
  patch : Bool,
) -> Bytes raise @cs.SessionError {
  let group = @cs.Changegroup::new()
  let mut at = 0
  while at < packets.length() {
    let len = length_at(packets, at)
    at += 4
    group.add_bytes(packets[at:at + len], format=format_of(patch))
    at += len
  }
  let out = @buffer.Buffer()
  out.write_byte(0)
  out.write_bytesview(group.encode())
  out.to_bytes()
}

///|
pub fn group(packets : BytesView, patch : Bool) -> Bytes {
  group_result(packets, patch) catch {
    e => failure(e)
  }
}

///|
fn merge_result(
  a : BytesView,
  b : BytesView,
  preference : String,
  patch : Bool,
) -> Bytes raise @cs.SessionError {
  let policy : @cs.ConflictPolicy = match preference {
    "PreferLocal" => PreferLocal
    "PreferRemote" => PreferRemote
    _ => AbortOnConflict
  }
  let format = format_of(patch)
  let left = @cs.decode(a, format~)
  let right = @cs.decode(b, format~)
  let result = @cs.merge_three_way(left, right, policy~)
  let mut disjoint = 0
  let mut identical = 0
  let mut deletes = 0
  for action in result.report.resolved {
    match action.kind {
      DisjointUpdateAutoMerged => disjoint += 1
      IdenticalInsert => identical += 1
      ConvergentDelete => deletes += 1
      _ => ()
    }
  }
  let counts : Json = {
    "kinds": result.report.conflicts.map(c => Show::to_string(c.kind)),
    "disjoint": disjoint,
    "identical": identical,
    "deletes": deletes,
  }
  let out = @buffer.Buffer()
  out.write_byte(0)
  framed(out, @utf8.encode(counts.stringify()))
  out.write_bytesview(result.batch.encode())
  out.to_bytes()
}

///|
pub fn merge(
  a : BytesView,
  b : BytesView,
  preference : String,
  patch : Bool,
) -> Bytes {
  merge_result(a, b, preference, patch) catch {
    e => failure(e)
  }
}
