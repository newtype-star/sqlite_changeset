///|
test "visit may stop on an inline, empty or omitted final cell before a corrupt suffix" {
  for
    bytes in [
      b"T\x02\x01\x00t\x00\x12\x00\x03\x01a\x05\xff", b"T\x01\x01t\x00\x12\x00\x03\x00\xff",
      b"T\x01\x01t\x00\x12\x00\x04\x00\xff", b"P\x02\x01\x00t\x00\x17\x00\x03\x01a\x00\xff",
    ] {
    let events = []
    assert_false(
      visit(bytes, event => {
        events.push(event)
        !(event is Row(..))
      }),
    )
    assert_eq(events.length(), 2)
    assert_true(events[1] is Row(..))
    ignore(bad_packet(bytes, InvalidOperation, bytes.length() - 1))
  }
}

///|
test "public diagnostics and data displays keep distinct wire roles visible" {
  let log = decode(update_wire)
  let table = log.tables[0]
  let row = table.changes[0]
  let warning = decode(b"T\x80\x01\x01t\x00").lint()[0]
  assert_eq(Show::to_string(@sqlite_changeset.Strict), "Strict")
  assert_eq(Show::to_string(@sqlite_changeset.Cells), "Cells")
  assert_true(Show::to_string(Limits::new()).contains("max_cells"))
  assert_true(Show::to_string(log).contains("Changeset"))
  assert_true(Show::to_string(table).contains("pk"))
  assert_true(Show::to_string(row).contains("indirect"))
  assert_true(Show::to_string(row.op).contains("Update"))
  assert_true(
    Show::to_string(whole_events(update_wire)[0]).contains("TableHeader"),
  )
  assert_true(
    Show::to_string(log.summarize().tables[0]).contains("patch_bytes"),
  )
  assert_eq(Show::to_string(warning.code), "NonMinimalLength")
  assert_true(Show::to_string(warning).contains("NonMinimalLength"))
  assert_eq(decode(patch_wire).lint(), [])
  assert_eq(decode(del_wire).lint(), [])
  let restored = log.invert()
  assert_eq(log.concat(restored).invert().invert(), log.concat(restored))
  let mixed = cg_batch([row, cg_row(Insert([Integer(2), Null, Null]))])
  let inverse = mixed.invert()
  assert_eq(inverse.tables[0].changes[0], restored.tables[0].changes[0])
  assert_eq(inverse.invert(), mixed)
}

///|
test "column bounds and budget failures distinguish a header from a row" {
  for count in [-1, 0, 32768] {
    let result = Ok(Table::new("t", column_count=count, pk_columns=[0])) catch {
      e => Err(e.code())
    }
    assert_eq(result, Err(InvalidColumns))
  }
  let t = Table::new("t", column_count=32767, pk_columns=[32766])
  assert_eq(t.column_count(), 32767)
  let valid = Table::new("t", column_count=1, pk_columns=[0])
  let group = @sqlite_changeset.Changegroup::new(
    limits=Limits::new(max_bytes=4),
  )
  let e = cg_reject(group, Batch::new(Changeset, [valid]))
  assert_eq(e.code(), LimitExceeded(TotalBytes, 4, 5))
  assert_eq(e.table_index(), Some(0))
  assert_eq(e.change_index(), None)
}

///|
test "concatenation preflights the combined size before copying a virtual 2 GiB packet" {
  let shared = Cell::blob(Bytes::make(1048576, 0))
  let half = single_row(
    Changeset,
    Bytes::makei(1024, i => if i == 0 { 1 } else { 0 }),
    Insert(Array::make(1024, shared)),
  )
  let result = Ok(half.concat(half)) catch { e => Err(e.code()) }
  assert_eq(result, Err(LimitExceeded(TotalBytes, 2147483647, 2147483647)))
}
