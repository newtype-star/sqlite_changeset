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
