///|
/// Keep exactly one result live in the child process. The caller separately
/// retains the input, which is already included in every baseline.
priv struct Retained {
  mut batch : @cs.Batch?
  mut summary : @cs.Summary?
  mut stream : @cs.StreamDecoder?
  mut consumed : Int32
}

///|
let retained : Retained = {
  batch: None,
  summary: None,
  stream: None,
  consumed: 0,
}

///|
#export_name("keptRows")
pub fn kept_rows() -> Int32 {
  if retained.batch is Some(batch) {
    return batch.tables.fold(init=0, (n, t) => n + t.changes.length())
  }
  if retained.summary is Some(s) {
    return s.changes
  }
  if retained.stream is Some(_) {
    return retained.consumed
  }
  0
}

///|
fn consume(
  mode : Int32,
  data : Bytes,
  block : Int32,
) -> Unit raise @cs.SessionError {
  match mode {
    0 => ()
    1 => retained.batch = Some(@cs.decode(data))
    2 => retained.summary = Some(@cs.summarize(data))
    3 => {
      guard block > 0 else { abort("chunk size must be positive") }
      let stream = @cs.StreamDecoder::new()
      let mut at = 0
      let mut rows = 0
      while at < data.length() {
        let end = at + block.min(data.length() - at)
        for event in stream.push(data[at:end]) {
          if event is Row(..) {
            rows += 1
          }
        }
        at = end
      }
      guard stream.finish() is [End(offset~)] &&
        offset == data.length().to_int64() else {
        abort("stream end")
      }
      retained.stream = Some(stream)
      retained.consumed = rows
    }
    _ => abort("unknown memory benchmark")
  }
}

///|
#export_name("retain")
pub fn retain(mode : Int32, data : Bytes, block : Int32) -> Unit {
  retained.batch = None
  retained.summary = None
  retained.stream = None
  retained.consumed = 0
  consume(mode, data, block) catch {
    e => abort(Show::to_string(e))
  }
}
