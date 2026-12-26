///|
test "size and writer agree at every signed 31-bit varint transition" {
  for
    (n, expected) in [
      (0, b"\x00"),
      (127, b"\x7f"),
      (128, b"\x81\x00"),
      (16383, b"\xff\x7f"),
      (16384, b"\x81\x80\x00"),
      (2097151, b"\xff\xff\x7f"),
      (2097152, b"\x81\x80\x80\x00"),
      (268435455, b"\xff\xff\xff\x7f"),
      (268435456, b"\x81\x80\x80\x80\x00"),
      (2147483647, b"\x87\xff\xff\xff\x7f"),
    ] {
    let out = @buffer.Buffer()
    write_length(out, n)
    assert_eq(varint_size(n), expected.length())
    assert_eq(out.to_bytes(), expected)
    let reader = Reader::new(None, Strict, Limits::default())
    reader.begin_length(Width, 0)
    for i in 0..<expected.length() {
      assert_eq(
        reader.length_byte(expected[i], None),
        if i + 1 < expected.length() {
          None
        } else {
          Some(n)
        },
      )
    }
  }
}
