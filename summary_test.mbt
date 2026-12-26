///|
using @sqlite_changeset {summarize}

///|
test "single-pass projection counts agree with SQLite" {
  let s = summarize(update_wire)
  assert_eq(s.format, Changeset)
  assert_eq(s.wire_bytes, 27)
  assert_eq(s.patch_bytes, 22)
  assert_eq(s.cells, 6)
  assert_eq(s.dropped_old_values, 1)
  assert_eq(s.table_groups, 1)
  assert_eq(s.tables[0].column_count, 3)
  assert_eq(s.tables[0].pk_columns, [0])
  assert_eq(s.tables[0].raw_name, b"t")
  assert_eq(s.updates, 1)
  assert_eq(s.indirect, 0)
  assert_false(s.has_duplicate_table_groups)
  assert_true(Show::to_string(s).contains("bytes=27 patch=22"))
  let p = summarize(patch_wire)
  assert_eq(p.cells, 3)
  assert_eq(p.patch_bytes, p.wire_bytes)
  assert_eq(p.dropped_old_values, 0)
  assert_eq(summarize(b"", format=Patchset).format, Patchset)
  assert_eq(summarize(b"").table_groups, 0)
}

///|
test "multi-table projection counts NULL, not Undefined or moved keys" {
  let t = Table::new("T", column_count=4, pk_order=[2, 0], changes=[
    { indirect: true, op: Insert([Text(b"q"), Null, Integer(1), Blob(b"x")]), },
    { indirect: false, op: Delete([Text(b"q"), Null, Integer(1), Blob(b"x")]), },
    {
      indirect: true,
      op: Update(old=[Text(b"x"), Null, Integer(2), Undefined], new=[
        Text(b"xyz"),
        Integer(3),
        Undefined,
        Undefined,
      ]),
    },
  ])
  let joined = decode(update_wire).concat(Batch::new(Changeset, [t]))
  let s = summarize(joined.encode())
  assert_eq(s, joined.summarize())
  assert_eq(s.table_groups, 2)
  assert_true(s.has_duplicate_table_groups)
  assert_eq(s.changes, 4)
  assert_eq(s.inserts, 1)
  assert_eq(s.deletes, 1)
  assert_eq(s.updates, 2)
  assert_eq(s.indirect, 2)
  assert_eq(s.cells, 22)
  assert_eq(s.tables[1].pk_columns, [0, 2])
  assert_eq(s.dropped_old_values, 4)
  let p = joined.to_patchset()
  assert_eq(s.patch_bytes, p.encode().length())
  assert_eq(summarize(p.encode()), p.summarize())
  assert_eq(p.summarize().cells, 13)
  assert_eq(summarize(del_wire).cells, 2)
}

///|
test "summary and table agree on SQL key order, compact keys and raw names" {
  let table = Table::new("仓库", column_count=3, pk_order=[2, 0])
  let s = Batch::new(Changeset, [table]).summarize().tables[0]
  assert_eq(s.name_utf8(), Some("仓库"))
  assert_eq(s.name_lossy(), table.name_lossy())
  assert_eq(s.pk_columns, [0, 2])
  assert_eq(s.pk_order(), [2, 0])
  let rebuilt = Table::new(
    s.name_lossy(),
    column_count=s.column_count,
    pk_order=s.pk_order(),
  )
  assert_eq(rebuilt, table)
  for i in [-1, 0, 1, 2, 3] {
    assert_eq(s.is_pk(i), table.is_pk(i))
  }
  let raw = summarize(b"T\x03\x01\x00\x01\xfft\x00").tables[0]
  assert_eq(raw.name_utf8(), None)
  assert_eq(raw.name_lossy(), "�t")
  assert_eq(raw.pk_order(), [0, 2])
}

///|
test "actual source bytes vs canonical model and strict error parity" {
  let raw = b"T\x80\x01\x01t\x00\x12\x00\x03\x80\x01x"
  let s = summarize(raw)
  assert_eq(s.wire_bytes, raw.length())
  assert_eq(s.patch_bytes, raw.length() - 2)
  assert_eq(decode(raw).summarize().wire_bytes, s.patch_bytes)
  let empty = summarize(b"T\x01\x01t\x00T\x01\x01u\x00")
  assert_eq(empty.tables.length(), 2)
  assert_eq(empty.tables[0].wire_bytes, 5)
  assert_eq(empty.changes, 0)
  for bytes in [raw, b"T\x01\x01", b"T\x01\x01t\x00\x12\x00\x05"] {
    let scanned = Ok(summarize(bytes, mode=Strict)) catch { e => Err(e) }
    let parsed = Ok(decode(bytes, mode=Strict)) catch { e => Err(e) }
    guard scanned is Err(e) && parsed is Err(expected) else {
      fail("expected both to reject")
    }
    assert_eq(e, expected)
  }
}
