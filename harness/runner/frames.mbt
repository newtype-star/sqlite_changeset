///|
/// The first byte selects the operation. Bit 4 asserts a P packet.
/// Multi-input payloads are nested u32-length frames.
pub fn replay(frame : BytesView) -> Bytes {
  execute(frame[0], frame[1:])
}

///|
pub fn execute(code : Byte, data : BytesView) -> Bytes {
  let op = code.to_int() & 15
  let patch = code >= 16
  match op {
    0 => codec(data, patch)
    1 | 2 =>
      @utf8.encode(
        probe(
          data,
          b"\x00\x03\x81\x04\x08\xfe",
          op == 2,
          16777216,
          2000,
          1000000,
          4096,
        ),
      )
    3 => group(data, patch)
    4 | 5 | 6 => {
      let n = length_at(data, 0)
      let second = 4 + n
      let m = length_at(data, second)
      guard second + 4 + m == data.length() else {
        abort("excess branch bytes")
      }
      let policy = match op {
        4 => "AbortOnConflict"
        5 => "PreferLocal"
        _ => "PreferRemote"
      }
      merge(data[4:second], data[second + 4:], policy, patch)
    }
    7 | 8 | 9 | 10 => snapshot_command(op, data, patch)
    _ => abort("unknown harness command")
  }
}
