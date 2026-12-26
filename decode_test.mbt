///|
using @sqlite_changeset {
  type SessionError,
  type DecodeMode,
  type StreamDecoder,
  type StreamEvent,
  type LintCode,
  decode,
  visit,
}

///|
let update_wire : Bytes = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"

///|
let patch_wire : Bytes = b"P\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01B\x00"

///|
let del_wire : Bytes = b"P\x04\x02\x00\x01\x00q\x00\x09\x00\x03\x01k\x01\x00\x00\x00\x00\x00\x00\x00\x02"

///|
fn bad_packet(
  input : BytesView,
  code : ErrorCode,
  offset : Int32,
  mode~ : DecodeMode = Compatible,
  format? : Format,
  limits~ : Limits = Limits::default(),
) -> SessionError raise {
  let result = Ok(decode(input, mode~, format?, limits~)) catch { e => Err(e) }
  guard result is Err(e) else { fail("accepted a malformed packet") }
  assert_eq(e.code(), code)
  assert_eq(e.offset(), Some(offset))
  assert_eq(e.stream_offset(), None)
  let stream = StreamDecoder::new(mode~, format?, limits~)
  let fault = try {
    for i in 0..<input.length() {
      ignore(stream.push(input[i:i + 1]))
    }
    ignore(stream.finish())
    None
  } catch {
    err => Some(err)
  }
  guard fault is Some(actual) else {
    fail("stream accepted a malformed packet")
  }
  assert_eq(actual.code(), code)
  assert_eq(actual.offset(), e.offset())
  assert_eq(actual.stream_offset(), Some(offset.to_int64()))
  assert_eq(actual.table_index(), e.table_index())
  assert_eq(actual.change_index(), e.change_index())
  assert_eq(actual.column_index(), e.column_index())
  e
}

///|
test "SQLite 3.53.4 record layouts, optional format and nonzero slice" {
  assert_eq(decode(b""), Batch::new(Changeset, []))
  assert_eq(decode(b"", format=Patchset), Batch::new(Patchset, []))
  let batch = decode(update_wire, mode=Strict)
  assert_eq(batch.format, Changeset)
  assert_eq(batch.tables[0].raw_name, b"t")
  assert_eq(batch.tables[0].changes, [
    {
      indirect: false,
      op: Update(old=[Integer(1), Text(b"A"), Undefined], new=[
        Undefined,
        Text(b"B"),
        Undefined,
      ]),
    },
  ])
  assert_eq(batch.lint(), [])
  assert_eq(
    decode(patch_wire).tables[0].changes[0].op,
    PatchUpdate([Integer(1), Text(b"B"), Undefined]),
  )
  assert_eq(
    decode(del_wire).tables[0].changes[0].op,
    PatchDelete([Text(b"k"), Integer(2)]),
  )
  let parent = b":T\x01\x01\x00\x12\x01\x03\x01A!"
  let t = decode(parent[1:10]).tables[0]
  assert_eq(t.raw_name, b"")
  assert_eq(t.pk, b"\x01")
  assert_eq(t.changes, [{ indirect: true, op: Insert([Text(b"A")]), }])
  guard t.changes[0].op is Insert(row) && row[0] is Text(value) else {
    fail("not text")
  }
  assert_eq(value.data(), parent)
  assert_eq(value.start_offset(), 9)
  ignore(bad_packet(parent[1:9], UnexpectedEof, 8))
  ignore(bad_packet(patch_wire, FormatMismatch, 0, format=Changeset))
  ignore(bad_packet(b"T\x01\x01x\x00P", FormatMismatch, 5))
}

///|
test "length provenance stays out of Show and never points past an edited model" {
  let model = decode(b"T\x80\x02\x01\x00t\x00\x12\x00\x03\x01k\x03\x80\x01v")
  let canonical = decode(model.encode())
  assert_eq(model, canonical)
  assert_eq(Show::to_string(model), Show::to_string(canonical))
  assert_false(Show::to_string(model).contains("length_notes"))
  assert_eq(model.lint().map(w => w.column_index), [None, Some(1)])
  let shorter = model.detach()
  shorter.tables[0].changes.clear()
  assert_eq(shorter.lint().map(w => w.code), [NonMinimalLength, EmptyTableGroup])
  model.tables[0] = decode(b"T\x01\x01t\x00\x12\x00\x03\x01k").tables[0]
  assert_eq(model.lint().map(w => w.column_index), [None])
  model.tables.clear()
  assert_eq(model.lint(), [])
}

///|
test "audit every compatible exception without losing source length diagnostics" {
  let raw = b"T\x80\x02\x01\x03\x00\x17\x00\x03\x80\x01a\x03\x01b\x03\x01A\x00T\x02\x01\x01\xff\x00"
  let model = decode(raw)
  assert_eq(model.tables[0].pk, b"\x01\x03")
  let notes = model.lint()
  let expected : Array[LintCode] = [
    NonMinimalLength,
    NonMinimalLength,
    EmptyTableName,
    IrregularPrimaryKey,
    ExplicitNewKey,
    NonUtf8Name,
    IrregularPrimaryKey,
    EmptyTableGroup,
  ]
  assert_eq(notes.map(n => n.code), expected)
  assert_eq(notes[0].offset, Some(1))
  assert_eq(notes[1].offset, Some(9))
  assert_eq(notes[1].column_index, Some(0))
  assert_eq(notes[4].column_index, Some(0))
  assert_eq(model.detach().lint(), notes)
  let canonical = model.encode()
  assert_eq(canonical.length(), raw.length() - 2)
  assert_eq(decode(canonical), model)
  assert_eq(decode(canonical).lint().length(), 6)
  ignore(bad_packet(raw, NonCanonicalVarint, 1, mode=Strict))
  ignore(bad_packet(canonical, InvalidPrimaryKey, 2, mode=Strict))
  ignore(bad_packet(b"T\x02\x01\x01x\x00", InvalidPrimaryKey, 2, mode=Strict))
  ignore(bad_packet(b"T\x01\x01\x00", InvalidName, 3, mode=Strict))
  ignore(bad_packet(b"T\x01\x01\xed\xa0\x80\x00", InvalidName, 3, mode=Strict))
  ignore(bad_packet(b"T\x01\x01x\x00", EmptyGroup, 5, mode=Strict))
  ignore(bad_packet(b"T\x01\x01x\x00T", EmptyGroup, 5, mode=Strict))
  let repeated = decode(b"T\x01\x01X\x00T\x01\x01x\x00")
  assert_eq(repeated.lint()[1].code, DuplicateTableGroup)
  let forged = single_row(Changeset, b"\x00", Insert([Null]))
  assert_eq(forged.lint()[0].code, MalformedModel(InvalidPrimaryKey))
}

///|
test "extended varint spellings and definite overflow before the fifth byte" {
  for
    bytes in [
      b"T\x80\x01\x01t\x00", b"T\x80\x80\x80\x80\x80\x01\x01t\x00", b"T\x80\x80\x80\x80\x80\x80\x80\x80\x01\x01t\x00",
    ] {
    assert_eq(decode(bytes).encode(), b"T\x01\x01t\x00")
    assert_eq(decode(bytes).lint()[0].code, NonMinimalLength)
  }
  ignore(bad_packet(b"T\x88\x80\x80\x80", VarintOverflow, 1))
  ignore(bad_packet(b"T\x87\xff\xff\xff", UnexpectedEof, 5))
  ignore(bad_packet(b"T\x87\xff\xff\xff\x7f", InvalidColumns, 1))
  ignore(bad_packet(b"T\x82\x80\x00", InvalidColumns, 1))
  ignore(bad_packet(b"T\x81", UnexpectedEof, 2))
  ignore(
    bad_packet(
      b"T\x01\x01t\x00\x12\x00\x03\x80",
      NonCanonicalVarint,
      8,
      mode=Strict,
    ),
  )
  ignore(
    bad_packet(b"T\x01\x01t\x00\x12\x00\x04\x88\x80\x80\x80", VarintOverflow, 8),
  )
  ignore(
    bad_packet(
      b"T\x01\x01t\x00\x12\x00\x04\x87\xff\xff\xff\x7f",
      UnexpectedEof,
      13,
    ),
  )
}

///|
test "field role failures precede invalid payloads and point to physical columns" {
  let cases : Array[(Bytes, ErrorCode, Int32)] = [
    (b"\x12", InvalidHeader, 0),
    (b"T\x00", InvalidColumns, 1),
    (b"T\x01\x00", InvalidPrimaryKey, 2),
    (b"T\x01\x01x", UnexpectedEof, 4),
    (b"T\x01\x01t\x00\x08", InvalidOperation, 5),
    (b"T\x01\x01t\x00\x09", UnexpectedEof, 6),
    (b"T\x01\x01t\x00\x09\x02", InvalidIndirect, 6),
    (b"T\x01\x01t\x00\x09\x00\x06", InvalidTag, 7),
    (b"T\x01\x01t\x00\x12\x00\x05", InvalidKey, 7),
    (b"T\x01\x01t\x00\x12\x00\x00", InvalidKey, 7),
    (b"T\x02\x00\x01t\x00\x09\x00\x00", InvalidField, 8),
    (b"T\x02\x01\x00t\x00\x17\x00\x03\x01k\x00\x00\x00", InvalidUpdate, 6),
    (b"T\x02\x01\x00t\x00\x17\x00\x03\x01k\x00\x00\x03", InvalidUpdate, 13),
    (b"T\x02\x01\x00t\x00\x17\x00\x03\x01k\x05\x00\x00", InvalidUpdate, 13),
  ]
  for (bytes, code, offset) in cases {
    ignore(bad_packet(bytes, code, offset))
  }
  let e = bad_packet(
    b"P\x04\x02\x00\x01\x00q\x00\x09\x00\x03\x01k\x05",
    InvalidKey,
    13,
  )
  assert_eq(e.table_index(), Some(0))
  assert_eq(e.change_index(), Some(0))
  assert_eq(e.column_index(), Some(2))
  assert_eq(
    Show::to_string(e),
    "InvalidKey at byte 13 table[0] change[0] column[2]",
  )
  let changed_key = b"T\x02\x01\x00t\x00\x17\x00\x03\x01a\x00\x03\x01A\x00"
  assert_eq(decode(changed_key).lint()[0].code, ExplicitNewKey)
  ignore(bad_packet(changed_key[:13], InvalidUpdate, 12, mode=Strict))
  let key_only = b"P\x02\x01\x00t\x00\x17\x00\x03\x01A\x00"
  assert_eq(decode(key_only).lint()[0].code, KeyOnlyPatchUpdate)
  ignore(bad_packet(key_only, InvalidUpdate, 6, mode=Strict))
}

///|
test "budgets charge actual wire slots and reject the first excess" {
  let exact = Limits::new(
    max_tables=1,
    max_bytes=27,
    max_cells=6,
    max_columns=3,
  )
  assert_eq(decode(update_wire, limits=exact).encode(), update_wire)
  assert_eq(
    decode(del_wire, limits=Limits::new(max_cells=2)).encode(),
    del_wire,
  )
  ignore(
    bad_packet(
      update_wire,
      LimitExceeded(TotalBytes, 26, 27),
      26,
      limits=Limits::new(max_bytes=26),
    ),
  )
  ignore(
    bad_packet(
      update_wire,
      LimitExceeded(Cells, 5, 6),
      7,
      limits=Limits::new(max_cells=5),
    ),
  )
  ignore(
    bad_packet(
      update_wire,
      LimitExceeded(Tables, 0, 1),
      0,
      limits=Limits::new(max_tables=0),
    ),
  )
  ignore(
    bad_packet(
      update_wire,
      LimitExceeded(Columns, 2, 3),
      1,
      limits=Limits::new(max_columns=2),
    ),
  )
  ignore(bad_packet(b"bad", InvalidHeader, 0, limits=Limits::new(max_bytes=2)))
}
