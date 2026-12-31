///|
/// Text ordering used by a table image. Reuse the same custom instance
/// across compatible snapshots, even when the underlying function is pure.
enum Collation {
  Binary
  NoCase
  RTrim
  Custom(UInt64, (BytesView, BytesView) -> Int32)
}

///|
pub fn Collation::binary() -> Collation {
  Binary
}

///|
/// SQLite NOCASE folds ASCII capitals only. At a shared NUL it breaks ties
/// by the ORIGINAL byte lengths, not by the remaining bytes.
pub fn Collation::nocase() -> Collation {
  NoCase
}

///|
/// Ignore trailing ASCII spaces (0x20), not tabs or other whitespace.
pub fn Collation::rtrim() -> Collation {
  RTrim
}

///|
let next_collation : @ref.Ref[UInt64] = @ref.Ref(0UL)

///|
/// The callback must be a deterministic, side-effect-free total preorder.
/// Each call creates a distinct schema identity, independent of how a
/// backend represents functions. Debugging never exposes the identity.
pub fn Collation::custom(
  compare : (BytesView, BytesView) -> Int32,
) -> Collation {
  next_collation.val += 1UL
  Custom(next_collation.val, compare)
}

///|
pub impl Eq for Collation with fn equal(a, b) {
  match (a, b) {
    (Binary, Binary) | (NoCase, NoCase) | (RTrim, RTrim) => true
    (Custom(x, _), Custom(y, _)) => x == y
    _ => false
  }
}

///|
pub impl Show for Collation with fn output(self, logger) {
  logger.write_string(
    match self {
      Binary => "Binary"
      NoCase => "NoCase"
      RTrim => "RTrim"
      Custom(_, _) => "Custom"
    },
  )
}

///|
pub impl @debug.Debug for Collation with fn to_repr(self) {
  @debug.Repr::literal(Show::to_string(self))
}

///|
fn trim_spaces(s : BytesView) -> BytesView {
  let mut end = s.length()
  while end > 0 && s[end - 1] == b' ' {
    end -= 1
  }
  s[:end]
}

///|
fn ascii_lower(byte : Byte) -> Int32 {
  let v = byte.to_int()
  if v >= 65 && v <= 90 {
    v + 32
  } else {
    v
  }
}

///|
/// Compare raw TEXT bytes. The result is exactly -1, 0 or 1, even if a
/// custom function returns the smallest signed 32-bit integer.
pub fn Collation::compare(
  self : Collation,
  a : BytesView,
  b : BytesView,
) -> Int32 {
  let d = match self {
    Binary => a.lexical_compare(b)
    RTrim => trim_spaces(a).lexical_compare(trim_spaces(b))
    NoCase => {
      for i in 0..<a.length().min(b.length()) {
        let x = ascii_lower(a[i])
        let y = ascii_lower(b[i])
        if x != y {
          return if x < y { -1 } else { 1 }
        }
        if x == 0 {
          break
        }
      }
      a.length().compare(b.length())
    }
    Custom(_, cmp) => cmp(a, b)
  }
  if d < 0 {
    -1
  } else if d > 0 {
    1
  } else {
    0
  }
}
