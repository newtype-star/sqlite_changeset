///|
using @sqlite_changeset {
  type Limits,
  type Table,
  type Cell,
  type Batch,
  type Change,
  detect_format,
}

///|
test "markers, limits and typed errors" {
  assert_eq(detect_format(b"T"), Some(Changeset))
  assert_eq(detect_format(b"P"), Some(Patchset))
  assert_eq(detect_format(b""), None)
  assert_eq(detect_format(b"\x00"), None)
  assert_eq(Limits::default(), Limits::new())
  let defaults : Limits = Default::default()
  assert_eq(defaults.max_bytes, 16 * 1024 * 1024)
  assert_eq(defaults.max_cells, 1000000)
  assert_eq(defaults.max_tables, 4096)
  assert_eq(defaults.max_columns, 2000)
  Limits::unlimited().validate()
  Limits::new(max_bytes=0, max_columns=0, max_cells=0, max_tables=0).validate()
  for
    (bad, resource) in [
      (Limits::new(max_bytes=-1), @sqlite_changeset.TotalBytes),
      (Limits::new(max_columns=32768), @sqlite_changeset.Columns),
      (Limits::new(max_columns=-1), @sqlite_changeset.Columns),
      (Limits::new(max_cells=-1), @sqlite_changeset.Cells),
      (Limits::new(max_tables=-1), @sqlite_changeset.Tables),
    ] {
    let result = Ok(bad.validate()) catch { e => Err(e) }
    guard result is Err(e) else { fail("invalid limit accepted") }
    assert_eq(e.code(), InvalidLimits(resource))
    assert_eq(e.offset(), None)
    assert_eq(e.stream_offset(), None)
    assert_eq(e.table_index(), None)
    assert_eq(e.change_index(), None)
    assert_eq(e.column_index(), None)
    assert_eq(Show::to_string(e).contains("InvalidLimits"), true)
  }
}

///|
test "PK declaration order differs from compact wire order" {
  let t = Table::new("库存", column_count=4, pk_order=[2, 0])
  assert_eq(t.name_utf8(), Some("库存"))
  assert_eq(t.name_lossy(), "库存")
  assert_eq(t.pk, b"\x02\x00\x01\x00")
  assert_eq(t.pk_columns(), [0, 2])
  assert_eq(t.pk_order(), [2, 0])
  assert_eq(t.column_count(), 4)
  for i, expected in [false, true, false, true, false, false] {
    assert_eq(t.is_pk(i - 1), expected)
  }
  let raw = Table::from_raw(b"\xff", pk=b"\x01\x01\x00")
  assert_eq(raw.name_utf8(), None)
  assert_eq(raw.name_lossy(), "�")
  assert_eq(raw.pk_order(), [0, 1])
  assert_eq(Table::from_raw(b"", pk=b"\x01").name_utf8(), Some(""))
  for keys in [[], [1, 1], [2], [-1], Array::make(256, 0)] {
    let result = Ok(Table::new("t", column_count=2, pk_order=keys)) catch {
      e => Err(e)
    }
    guard result is Err(e) else { fail("invalid keys accepted") }
    assert_eq(e.code(), InvalidPrimaryKey)
  }
  for
    (name, pk, code) in [
      (b"a\x00b", b"\x01", @sqlite_changeset.InvalidName),
      (b"", b"", @sqlite_changeset.InvalidColumns),
      (b"", b"\x00", @sqlite_changeset.InvalidPrimaryKey),
      (b"", Bytes::make(256, 1), @sqlite_changeset.InvalidPrimaryKey),
    ] {
    let result = Ok(Table::from_raw(name, pk~)) catch { e => Err(e) }
    guard result is Err(e) else { fail("invalid header accepted") }
    assert_eq(e.code(), code)
  }
}

///|
test "text conversion preserves NUL, BOM and code point boundaries" {
  for
    str in [
      "", "abc", "a\u0000b", "\uFEFF界", "😀", "\u{10FFFF}", "\u0800", "\uD7FF",
      "\uE000",
    ] {
    let t = Cell::text(str)
    assert_eq(t.as_string(), Some(str))
    assert_eq(t.as_string_lossy(), str)
  }
  for
    bytes in [
      b"\x80", b"\xff", b"\xc1\x80", b"\xc2", b"\xfe", b"\xe0\x80\x80", b"\xe1A\x80",
      b"\xed\xa0\x80", b"\xf0\x8f\xbf\xbf", b"\xf4\x90\x80\x80", b"\xf5\x80\x80\x80",
    ] {
    let t : Cell = Text(bytes[:])
    assert_eq(t.as_string(), None)
    assert_true(t.as_string_lossy().contains("�"))
  }
  for
    invalid in [
      String::from_array([(0xd800).unsafe_to_char()]),
      String::from_array([(0xd800).unsafe_to_char(), 'A']),
      String::from_array(['A', (0xdc00).unsafe_to_char()]),
    ] {
    let text = Ok(Cell::text(invalid)) catch { e => Err(e) }
    guard text is Err(e) else { fail("accepted lone surrogate") }
    assert_eq(e.code(), InvalidText)
    let table = Ok(Table::new(invalid, column_count=1, pk_order=[0])) catch {
      e => Err(e)
    }
    guard table is Err(name_error) else { fail("accepted invalid name") }
    assert_eq(name_error.code(), InvalidName)
  }
}

///|
test "bits, absent values and recursive detachment" {
  assert_not_eq(Cell::Undefined, Cell::Null)
  assert_not_eq(Cell::real(-0.0), Cell::real(0.0))
  assert_eq(Cell::real(0.5).as_double(), Some(0.5))
  assert_eq(Cell::int(42).as_double(), None)
  assert_eq(Cell::blob(b"").as_string(), None)
  assert_eq(Cell::Null.as_string_lossy(), "Null")
  let bytes = b"xyz"
  let row : Array[Cell] = [Integer(1), Text(bytes[1:2]), Blob(bytes[1:])]
  let changes : Array[Change] = [
    { indirect: false, op: Insert(row), },
    { indirect: false, op: Delete(row), },
    { indirect: true, op: Update(old=row, new=row), },
    { indirect: false, op: PatchDelete([row[0]]), },
    { indirect: false, op: PatchUpdate(row), },
  ]
  let t = Table::new("t", column_count=3, pk_order=[0], changes~)
  let batch = Batch::new(Changeset, [t])
  let independent = batch.detach()
  assert_eq(batch, independent)
  let copy = batch.filter_tables(_ => true).tables[0].changes[0]
  row[0] = Integer(2)
  guard independent.tables[0].changes[0].op is Insert(owned) else {
    fail("missing row")
  }
  guard owned[1] is Text(text) && owned[2] is Blob(blob) else {
    fail("wrong type")
  }
  assert_eq(text.data(), b"y")
  assert_eq(blob.data(), b"yz")
  assert_eq(owned[0], Integer(1))
  assert_eq(copy.op, Insert(owned))
}
