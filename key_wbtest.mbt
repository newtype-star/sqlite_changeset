///|
test "storage order and canonical keys agree at binary64 rounding boundaries" {
  let classes : Array[Array[Cell]] = [
    [Undefined],
    [Null],
    [RealBits(0xfff0000000000000UL)],
    [RealBits(0xc3e0000000000001UL)],
    [Integer(-9223372036854775808L), RealBits(0xc3e0000000000000UL)],
    [Integer(-9223372036854775807L)],
    [Integer(-9007199254740993L)],
    [Integer(-9007199254740992L), RealBits(0xc340000000000000UL)],
    [RealBits(0xbff8000000000000UL)],
    [Integer(-1L), RealBits(0xbff0000000000000UL)],
    [RealBits(0x8000000000000001UL)],
    [Integer(0L), RealBits(0UL), RealBits(0x8000000000000000UL)],
    [RealBits(1UL)],
    [Integer(1L), RealBits(0x3ff0000000000000UL)],
    [RealBits(0x3ff8000000000000UL)],
    [Integer(9007199254740992L), RealBits(0x4340000000000000UL)],
    [Integer(9007199254740993L)],
    [RealBits(0x43dfffffffffffffUL)],
    [Integer(9223372036854775807L)],
    [RealBits(0x43e0000000000000UL)],
    [RealBits(0x7ff0000000000000UL)],
    [RealBits(0x7ff8000000000001UL)],
    [RealBits(0xfff8000000000001UL)],
    [Text(b"")],
    [Text(b"z")],
    [Text(b"z\x00")],
    [Text(b"\x80")],
    [Blob(b"")],
    [Blob(b"yy")],
    [Blob(b"z")],
  ]
  fn index_key(cell : Cell) -> Bytes {
    let out = @buffer.Buffer()
    append_key_cell(out, cell)
    out.to_bytes()
  }
  for i, left in classes {
    for j, right in classes {
      for a in left {
        for b in right {
          assert_eq(a.compare_storage(b), i.compare(j))
          assert_eq(index_key(a) == index_key(b), i == j)
        }
      }
    }
  }
}

///|
test "key helpers accept both cached and uncached physical column positions" {
  let header = Table::new("t", column_count=3, pk_columns=[2, 1])
  let columns = header.pk_columns()
  let insert : Change = {
    indirect: false,
    op: Insert([Null, Integer(1), Text(b"a")]),
  }
  let compact : Change = {
    indirect: true,
    op: PatchDelete([Integer(1), Text(b"a")]),
  }
  let edit : Change = {
    indirect: true,
    op: Update(old=[Undefined, Integer(1), Text(b"a")], new=[
      Undefined,
      Undefined,
      Text(b"b"),
    ]),
  }
  assert_eq(row_key(header, insert), next_key(header, compact))
  assert_eq(row_key(header, edit, columns~), row_key(header, insert))
  assert_eq(next_key(header, edit), next_key(header, edit, columns~))
  assert_not_eq(next_key(header, edit), next_key(header, insert))
}
