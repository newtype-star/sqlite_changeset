///|
using @sqlite_changeset {invert, to_patchset}

///|
test "native update, inverse and patch bytes" {
  let batch = decode(update_wire)
  let inverse = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01B\x00\x00\x03\x01A\x00"
  assert_eq(invert(batch).encode(), inverse)
  assert_eq(batch.invert().invert(), batch)
  assert_eq(to_patchset(batch).encode(), patch_wire)
  assert_eq(batch.to_patchset(), decode(patch_wire))
  assert_eq(decode(b"").invert().encode(), b"")
  assert_eq(decode(b"").to_patchset().format, Patchset)
  for patch in [decode(b"", format=Patchset), decode(patch_wire)] {
    let undo = Ok(patch.invert()) catch { e => Err(e.code()) }
    let project = Ok(patch.to_patchset()) catch { e => Err(e.code()) }
    assert_eq(undo, Err(ExpectedChangeset))
    assert_eq(project, Err(ExpectedChangeset))
  }
}

///|
test "swap provided NOCASE key, preserve absent key and indirect flag" {
  let t = single_row(
    Changeset,
    b"\x02\x00\x01",
    Update(old=[Text(b"a"), Null, Integer(7)], new=[
      Text(b"A"),
      Blob(b"x"),
      Undefined,
    ]),
    indirect=true,
  )
  let back = t.invert()
  assert_eq(back.tables[0].changes[0], {
    indirect: true,
    op: Update(old=[Text(b"A"), Blob(b"x"), Integer(7)], new=[
      Text(b"a"),
      Null,
      Undefined,
    ]),
  })
  assert_eq(back.invert(), t)
  assert_eq(
    t.to_patchset().tables[0].changes[0].op,
    PatchUpdate([Text(b"A"), Blob(b"x"), Integer(7)]),
  )
  let key_only = decode(b"T\x02\x01\x00t\x00\x17\x00\x03\x01a\x00\x03\x01A\x00")
  assert_eq(
    key_only.invert().encode(),
    b"T\x02\x01\x00t\x00\x17\x00\x03\x01A\x00\x03\x01a\x00",
  )
  assert_eq(
    key_only.to_patchset().encode(),
    b"P\x02\x01\x00t\x00\x17\x00\x03\x01A\x00",
  )
}

///|
test "compact deletes, ordered transforms and independent arrays" {
  let row : Array[Cell] = [Text(b"k"), Null, Integer(2), Blob(b"x")]
  let t = Table::new("q", column_count=4, pk_columns=[2, 0], changes=[
    { indirect: false, op: Delete(row), },
    { indirect: true, op: Insert(row), },
  ])
  let input = Batch::new(Changeset, [t])
  let inverse = input.invert()
  assert_eq(inverse.invert(), input)
  assert_eq(inverse.tables[0].changes[1].op, Delete(row))
  let projected = input.to_patchset()
  assert_eq(
    projected.tables[0].changes[0],
    decode(del_wire).tables[0].changes[0],
  )
  assert_eq(projected.tables[0].changes[1].op, Insert(row))
  let joined = input.concat(decode(update_wire))
  assert_eq(joined.tables.length(), 2)
  let filtered = joined.filter_tables(x => x.raw_name == b"q")
  assert_eq(filtered, input)
  row[0] = Integer(42)
  for fresh in [filtered, joined, inverse, projected] {
    match fresh.tables[0].changes[0].op {
      Insert(r) | Delete(r) | PatchDelete(r) => assert_eq(r[0], Text(b"k"))
      _ => fail("missing row")
    }
  }
  let mixed = Ok(joined.concat(projected)) catch { e => Err(e.code()) }
  assert_eq(mixed, Err(FormatMismatch))
}
