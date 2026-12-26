///|
/// Validate UTF-16 first. The core encoder handles lone surrogates
/// differently across targets (replacement on JS, panic elsewhere).
fn checked_utf8(value : String, code : ErrorCode) -> Bytes raise SessionError {
  let mut i = 0
  while i < value.length() {
    let u = value[i]
    i += 1
    if u.is_leading_surrogate() {
      guard i < value.length() && value[i].is_trailing_surrogate() else {
        raise session_error(code)
      }
      i += 1
    } else if u.is_trailing_surrogate() {
      raise session_error(code)
    }
  }
  @utf8.encode(value)
}

///|
/// RFC 3629 without decoding or allocating a String. Restrict the second
/// byte on the four boundary leads to exclude overlongs and surrogates.
fn valid_utf8(bytes : BytesView) -> Bool {
  let mut i = 0
  while i < bytes.length() {
    let lead = bytes[i].to_int()
    i += 1
    if lead < 0x80 {
      continue
    }
    if lead < 0xc2 || lead > 0xf4 {
      return false
    }
    let rest = if lead < 0xe0 { 1 } else if lead < 0xf0 { 2 } else { 3 }
    if rest > bytes.length() - i {
      return false
    }
    let second = bytes[i].to_int()
    if (lead == 0xe0 && second < 0xa0) ||
      (lead == 0xed && second >= 0xa0) ||
      (lead == 0xf0 && second < 0x90) ||
      (lead == 0xf4 && second > 0x8f) {
      return false
    }
    for _ in 0..<rest {
      if (bytes[i].to_int() & 0xc0) != 0x80 {
        return false
      }
      i += 1
    }
  }
  true
}

///|
fn strict_text(bytes : BytesView) -> String? {
  guard valid_utf8(bytes) else { return None }
  Some(@utf8.decode(bytes)) catch {
    _ => None
  }
}
