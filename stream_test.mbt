///|
fn whole_events(bytes : BytesView) -> Array[StreamEvent] raise SessionError {
  let out = []
  ignore(
    visit(bytes, event => {
      out.push(event)
      true
    }),
  )
  out
}

///|
fn chunk_events(
  bytes : BytesView,
  split : Int32,
) -> Array[StreamEvent] raise SessionError {
  let d = StreamDecoder::new()
  let out = []
  for event in d.push(bytes[:split]) {
    out.push(event)
  }
  for event in d.push(b"") {
    out.push(event)
  }
  for event in d.push(bytes[split:]) {
    out.push(event)
  }
  for event in d.finish() {
    out.push(event)
  }
  out
}

///|
test "every split, including in names, numbers, sizes and text" {
  let big = Table::new("记录", column_count=128, pk_columns=[3, 0], changes=[
    {
      indirect: true,
      op: Insert(
        Array::makei(128, i => {
          match i {
            0 => Integer(-9223372036854775808L)
            1 => RealBits(0xfff8000000000007UL)
            2 => Text(b"\x00\x80")
            3 => Blob(b"")
            4 => Cell::blob(Bytes::make(128, 0x54))
            _ => Null
          }
        }),
      ),
    },
  ])
  for
    wire in [
      b"",
      update_wire,
      patch_wire,
      del_wire,
      b"T\x01\x01t\x00T\x01\x01u\x00\x12\x00\x03\x00\x09\x01\x03\x01x",
      Batch::new(Changeset, [big]).encode(),
    ] {
    let expected = whole_events(wire)
    for split in 0..<=wire.length() {
      assert_eq(chunk_events(wire, split), expected)
    }
    let s = StreamDecoder::new()
    let items = []
    for i in 0..<wire.length() {
      for item in s.push(wire[i:i + 1]) {
        items.push(item)
      }
    }
    for item in s.finish() {
      items.push(item)
    }
    assert_eq(items, expected)
    let tables : Array[Table] = []
    for event in items {
      match event {
        TableHeader(table~, ..) => tables.push(table)
        Row(change~, ..) => tables[tables.length() - 1].changes.push(change)
        End(offset~) => assert_eq(offset, wire.length().to_int64())
      }
    }
    assert_eq(tables, decode(wire).tables)
  }
}

///|
test "consumer termination and stream lifecycle" {
  let events = whole_events(update_wire)
  guard events[0] is TableHeader(format=Changeset, offset=0L, table~) else {
    fail("header")
  }
  assert_eq(table.changes, [])
  guard events[1] is Row(offset=7L, ..) else { fail("row offset") }
  assert_eq(events[2], End(offset=27L))
  let mut count = 0
  let fully_read = visit(b"T\x01\x01t\x00\x12\x00\x03\x01a\xff", e => {
    count += 1
    !(e is Row(..))
  })
  assert_false(fully_read)
  assert_eq(count, 2)
  assert_false(visit(update_wire, _ => false))
  let d = StreamDecoder::new()
  assert_eq(d, StreamDecoder::new())
  assert_eq(d.push(b"T\x01\x01na"), [])
  let other = StreamDecoder::new()
  ignore(other.push(b"T\x01\x01na"))
  assert_eq(d, other)
  assert_true(Show::to_string(other).contains("bytes=5"))
  let eof = Ok(d.finish()) catch { e => Err(e) }
  guard eof is Err(err) else { fail("accepted name without terminator") }
  assert_eq(err.code(), UnexpectedEof)
  assert_eq(err.stream_offset(), Some(5L))
  assert_true(Show::to_string(err).contains("at byte 5"))
  let closed = Ok(d.push(b"\x00")) catch { e => Err(e) }
  guard closed is Err(closed) else { fail("continued after finish") }
  assert_eq(closed.code(), StreamClosed)
  let failed = StreamDecoder::new()
  let invalid = Ok(failed.push(b"?")) catch { e => Err(e) }
  assert_true(invalid is Err(_))
  let again = Ok(failed.finish()) catch { e => Err(e) }
  guard again is Err(err2) else { fail("continued after failure") }
  assert_eq(err2.code(), StreamClosed)
}

///|
test "all prefixes agree and complete records can be valid prefixes" {
  for wire in [update_wire, patch_wire, del_wire] {
    for n in 0..<=wire.length() {
      let part = wire[:n]
      let result = Ok(whole_events(part)) catch { e => Err(e) }
      match result {
        Ok(items) => assert_eq(chunk_events(part, n / 2), items)
        Err(e) => ignore(bad_packet(part, e.code(), n))
      }
    }
  }
}
