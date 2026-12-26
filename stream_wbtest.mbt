///|
test "finish and failures drop the current row and scratch but preserve events" {
  let complete = b"T\x03\x01\x00\x00t\x00\x12\x00\x03\x01k\x05\x05"
  // The last BLOB in this UPDATE declares 16 KiB. Provide only half.
  let partial = b"\x17\x00\x03\x01k\x05\x05\x00\x05\x04\x81\x80\x00"
  let body = Bytes::make(8192, 0x61)
  let limit = complete.length() + partial.length() + body.length()
  let excess : ErrorCode = LimitExceeded(TotalBytes, limit, limit + 1)
  for expected in [None, Some(UnexpectedEof), Some(excess)] {
    let d = StreamDecoder::new(limits=Limits::new(max_bytes=limit))
    let events = d.push(complete)
    let reader = d.reader
    if expected is Some(_) {
      ignore(d.push(partial))
      ignore(d.push(body))
      assert_eq(reader.first.length(), 3)
      assert_eq(reader.second.length(), 2)
      assert_eq(reader.scratch.buf.length(), body.length())
    }
    let buf = reader.scratch.buf
    let actual = try {
      if expected == Some(excess) {
        ignore(d.push(b"x"))
      } else {
        ignore(d.finish())
      }
      None
    } catch {
      e => Some(e.code())
    }
    assert_eq(actual, expected)
    if expected is Some(_) {
      assert_false(physical_equal(buf, reader.scratch.buf))
      assert_eq(reader.consumed, limit.to_int64())
    }
    assert_true(reader.scratch.buf.is_empty())
    assert_eq(reader.first, [])
    assert_eq(reader.second, [])
    assert_eq(reader.pk, b"")
    assert_eq(reader.keys, [])
    guard events[0] is TableHeader(table~, ..) else { fail("header") }
    assert_eq(table.pk, b"\x01\x00\x00")
    guard events[1] is Row(change~, ..) else { fail("row") }
    assert_eq(change.op, Insert([Text(b"k"), Null, Null]))
  }
}
