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
fn check_closed(d : StreamDecoder, pos : Int32) -> Unit raise {
  assert_eq(Show::to_string(d), "StreamDecoder(bytes=\{pos}, closed=true)")
  let closed : SessionError = SessionError(
    code=StreamClosed,
    offset=Some(pos),
    stream_offset=Some(pos.to_int64()),
    table_index=None,
    change_index=None,
    column_index=None,
  )
  let pushed = Ok(d.push(b"\x00")) catch { e => Err(e) }
  let finished = Ok(d.finish()) catch { e => Err(e) }
  assert_eq(pushed, Err(closed))
  assert_eq(finished, Err(closed))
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
    check_closed(s, wire.length())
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
  check_closed(d, 5)
}

///|
test "failed streams count up to the decisive byte for every split" {
  let cases : Array[(Bytes, ErrorCode, Int32, Int32)] = [
    (b"?", InvalidHeader, 0, 0),
    (b"T\x01\x01t\x00\x12\x02!", InvalidIndirect, 6, 6),
    (b"T\x01\x01t\x00\x12\x00\x03\x01A\x12\x02", InvalidIndirect, 11, 11),
    (b"T\x88\x80\x80\x80", VarintOverflow, 1, 4),
    (b"T\x03\x00\x00\x00!", InvalidPrimaryKey, 2, 4),
    (b"T\x01\x01\xed\xa0\x80\x00!", InvalidName, 3, 6),
    (b"T\x01\x01t\x00\x17\x00\x03\x00\x00", InvalidUpdate, 5, 9),
    (b"T\x01\x01t\x00\x12\x00\x03\x81\x00x", UnexpectedEof, 11, 11),
  ]
  for (wire, code, offset, consumed) in cases {
    for split in 0..<=wire.length() {
      let d = StreamDecoder::new(mode=Strict)
      let result = try {
        for i in 0..<split {
          ignore(d.push(wire[i:i + 1]))
        }
        ignore(d.push(wire[split:]))
        ignore(d.finish())
        None
      } catch {
        e => Some(e)
      }
      guard result is Some(e) else { fail("accepted malformed stream") }
      assert_eq(e.code(), code)
      assert_eq(e.stream_offset(), Some(offset.to_int64()))
      check_closed(d, consumed)
    }
  }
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
