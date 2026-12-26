///|
using @sqlite_changeset {type ErrorCode, type Format, type Op, encode}

///|
fn single_row(
  fmt : Format,
  pk : Bytes,
  op : Op,
  indirect~ : Bool = false,
) -> Batch {
  Batch::new(fmt, [{ raw_name: b"t", pk, changes: [{ op, indirect, }], }])
}

///|
test "write the SQLite 3.53.4 update and compact delete vectors" {
  let change = single_row(
    Changeset,
    b"\x01\x00\x00",
    Update(old=[Integer(1), Text(b"A"), Undefined], new=[
      Undefined,
      Text(b"B"),
      Undefined,
    ]),
  )
  let expected = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"
  assert_eq(change.encode(), expected)
  assert_eq(encode(change), expected)
  let del = single_row(
    Patchset,
    b"\x02\x00\x01\x00",
    PatchDelete([Text(b"k"), Integer(2)]),
  )
  assert_eq(
    del.encode(),
    b"P\x04\x02\x00\x01\x00t\x00\x09\x00\x03\x01k\x01\x00\x00\x00\x00\x00\x00\x00\x02",
  )
  assert_eq(Batch::new(Patchset, []).encode(), b"")
  let legacy = single_row(
    Patchset,
    b"\x01\x01\x00",
    PatchUpdate([Text(b"x"), Blob(b"y"), Null]),
    indirect=true,
  )
  assert_eq(
    legacy.encode(),
    b"P\x03\x01\x01\x00t\x00\x17\x01\x03\x01x\x04\x01y\x05",
  )
}

///|
test "emit big-endian values without floating-point or text conversions" {
  let row : Array[Cell] = [
    Integer(-9223372036854775808L),
    Integer(9223372036854775807L),
    RealBits(0x7ff8000000000001UL),
    Text(b"\xff\x00"),
    Blob(b""),
    Null,
  ]
  let data = single_row(
    Changeset,
    b"\x01\x00\x00\x00\x00\x00",
    Insert(row),
    indirect=true,
  ).encode()
  assert_eq(
    data, b"T\x06\x01\x00\x00\x00\x00\x00t\x00\x12\x01\x01\x80\x00\x00\x00\x00\x00\x00\x00\x01\x7f\xff\xff\xff\xff\xff\xff\xff\x02\x7f\xf8\x00\x00\x00\x00\x00\x01\x03\x02\xff\x00\x04\x00\x05",
  )
  let gone = single_row(Changeset, b"\x01", Delete([Text(b"")]))
  assert_eq(gone.encode(), b"T\x01\x01t\x00\x09\x00\x03\x00")
}

///|
test "canonical lengths at every small transition" {
  for
    (n, prefix) in [
      (0, b"\x00"),
      (127, b"\x7f"),
      (128, b"\x81\x00"),
      (16383, b"\xff\x7f"),
      (16384, b"\x81\x80\x00"),
      (2097152, b"\x81\x80\x80\x00"),
    ] {
    let payload = Bytes::make(n, 0x55)
    let bytes = single_row(Changeset, b"\x01", Insert([Cell::blob(payload)])).encode()
    assert_eq(bytes.length(), 8 + n + prefix.length())
    assert_eq(bytes[8:8 + prefix.length()].to_owned(), prefix)
    assert_eq(bytes[8 + prefix.length():].to_owned(), payload)
  }
  let table = Table::new("", column_count=128, pk_columns=[127])
  assert_true(Batch::new(Changeset, [table]).encode().has_prefix(b"T\x81\x00"))
}

///|
fn encoding_error(batch : Batch) -> @sqlite_changeset.SessionError raise {
  let result = Ok(batch.encode()) catch { e => Err(e) }
  guard result is Err(e) else { fail("unexpectedly encoded an invalid model") }
  assert_eq(e.offset(), None)
  assert_eq(e.table_index(), Some(0))
  e
}

///|
test "model validation handles all layouts and compact column indices" {
  let cases : Array[(Format, Op, ErrorCode, Int32?)] = [
    (Changeset, PatchDelete([Integer(1)]), InvalidOperation, None),
    (Patchset, Delete([Integer(1), Null]), InvalidOperation, None),
    (Changeset, Insert([Null]), WrongWidth, None),
    (Changeset, Delete([Undefined, Null]), InvalidField, Some(0)),
    (Changeset, Insert([Null, Null]), InvalidKey, Some(1)),
    (Patchset, PatchDelete([Null]), InvalidKey, Some(1)),
    (Patchset, PatchUpdate([Null, Undefined]), InvalidKey, Some(1)),
    (Changeset, Update(old=[Null, Integer(1)], new=[Null]), WrongWidth, None),
    (
      Changeset,
      Update(old=[Null, Integer(1)], new=[Undefined, Undefined]),
      InvalidUpdate,
      Some(0),
    ),
    (
      Changeset,
      Update(old=[Undefined, Integer(1)], new=[Null, Undefined]),
      InvalidUpdate,
      Some(0),
    ),
    (
      Changeset,
      Update(old=[Undefined, Integer(1)], new=[Undefined, Null]),
      InvalidKey,
      Some(1),
    ),
    (
      Changeset,
      Update(old=[Undefined, Integer(1)], new=[Undefined, Undefined]),
      InvalidUpdate,
      None,
    ),
  ]
  for (fmt, op, code, column) in cases {
    let e = encoding_error(single_row(fmt, b"\x00\x01", op))
    assert_eq(e.code(), code)
    assert_eq(e.change_index(), Some(0))
    assert_eq(e.column_index(), column)
  }
  let bad = Batch::new(Changeset, [
    { raw_name: b"private\x00key", pk: b"\x01", changes: [], },
  ])
  let e = encoding_error(bad)
  assert_eq(e.code(), InvalidName)
  assert_false(Show::to_string(e).contains("private"))
  assert_eq(
    encoding_error(single_row(Changeset, b"", Insert([]))).code(),
    InvalidColumns,
  )
  assert_eq(
    encoding_error(single_row(Changeset, b"\x00", Insert([Null]))).code(),
    InvalidPrimaryKey,
  )
}

///|
test "size preflight rejects a virtual 2 GiB model before output allocation" {
  let large = Cell::blob(Bytes::make(1048576, 0))
  let table = Table::new("t", column_count=2048, pk_columns=[0], changes=[
    { indirect: false, op: Insert(Array::make(2048, large)), },
  ])
  let e = encoding_error(Batch::new(Changeset, [table]))
  assert_eq(e.code(), LimitExceeded(TotalBytes, 2147483647, 2147483647))
}
