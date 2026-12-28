///|
test "binary text, NOCASE with NUL and RTRIM compare raw bytes" {
  let binary = @sqlite_changeset.Collation::binary()
  let fold = @sqlite_changeset.Collation::nocase()
  let trim = @sqlite_changeset.Collation::rtrim()
  assert_eq(binary.compare(b"A", b"a"), -1)
  assert_eq(binary.compare(b"a\x00x", b"a\x00b"), 1)
  assert_eq(fold.compare(b"A", b"_"), 1)
  assert_eq(fold.compare(b"A\x00x", b"a\x00z"), 0)
  assert_eq(fold.compare(b"A\x00xz", b"a\x00z"), 1)
  assert_eq(fold.compare(b"\xc3\x84", b"\xc3\xa4"), -1)
  assert_eq(fold.compare(b"foo", b"FOO"), 0)
  assert_eq(trim.compare(b"  ", b""), 0)
  assert_eq(trim.compare(b"a\t ", b"a"), 1)
  assert_eq(trim.compare(b"x \x00", b"x\x00"), 1)
  assert_eq(trim.compare(b"a ", b"a"), 0)
  assert_eq(binary, @sqlite_changeset.Collation::binary())
  assert_eq(fold, @sqlite_changeset.Collation::nocase())
  assert_eq(trim, @sqlite_changeset.Collation::rtrim())
  assert_not_eq(binary, fold)
  assert_eq(Show::to_string(binary), "Binary")
  assert_eq(Show::to_string(fold), "NoCase")
  assert_eq(Show::to_string(trim), "RTrim")
}

///|
test "custom ordering has stable identity and a bounded sign" {
  fn length_order(a : BytesView, b : BytesView) -> Int32 {
    if a.length() < b.length() {
      -2147483648
    } else if a.length() == b.length() {
      0
    } else {
      17
    }
  }
  let rule = @sqlite_changeset.Collation::custom(length_order)
  assert_eq(rule, rule)
  assert_not_eq(rule, @sqlite_changeset.Collation::custom(length_order))
  assert_eq(Show::to_string(rule), "Custom")
  assert_eq(@debug.to_string(rule), "Custom")
  assert_eq(rule.compare(b"", b"hello"), -1)
  assert_eq(rule.compare(b"x", b"y"), 0)
  assert_eq(rule.compare(b"xx", b"y"), 1)
}
