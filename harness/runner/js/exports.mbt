///|
#export_name("replay")
pub fn replay(packet : Bytes) -> Bytes {
  @runner.replay(packet)
}

///|
#export_name("codec")
pub fn codec(data : Bytes, patch : Bool) -> Bytes {
  @runner.codec(data, patch)
}

///|
#export_name("group")
pub fn group(data : Bytes, patch : Bool) -> Bytes {
  @runner.group(data, patch)
}

///|
#export_name("merge")
pub fn merge(
  left : Bytes,
  right : Bytes,
  preference : String,
  patch : Bool,
) -> Bytes {
  @runner.merge(left, right, preference, patch)
}

///|
#export_name("probe")
pub fn probe(
  bytes : Bytes,
  pattern : Bytes,
  strict : Bool,
  limit : Int32,
  cols : Int32,
  cells : Int32,
  tables : Int32,
) -> String {
  @runner.probe(bytes, pattern, strict, limit, cols, cells, tables)
}
