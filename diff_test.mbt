///|
test "delta emits sparse non-key writes and exact replacements in key order" {
  let h = cg_table([])
  let rules = [(0, Collation::nocase()), (2, Collation::rtrim())]
  let old : Array[Cell] = [Text(b"A"), Null, Text(b"x")]
  let new : Array[Cell] = [Text(b"a"), Null, Text(b"x")]
  let b = Snapshot::new([
    TableImage::new(h, collations=rules, rows=[
      old,
      [Integer(1), Blob(b""), Text(b"v")],
    ]),
  ])
  let a = Snapshot::new([
    TableImage::new(h, collations=rules, rows=[
      new,
      [Integer(1), Blob(b""), Text(b"v ")],
    ]),
  ])
  let delta = @sqlite_changeset.diff_tables(b, a)
  let expect = cg_batch([
    cg_row(
      Update(old=[Integer(1), Undefined, Text(b"v")], new=[
        Undefined,
        Undefined,
        Text(b"v "),
      ]),
    ),
    cg_row(Delete(old)),
    cg_row(Insert(new)),
  ])
  assert_eq(delta, expect)
  assert_eq(b.diff(a, format=Patchset), expect.to_patchset())
  let result = b.apply(delta)
  assert_eq(result.snapshot, a)
  let reverse = b.invert(delta)
  assert_eq(a.apply(reverse).snapshot, b)
  assert_eq(a.invert(reverse), delta)
  let pair = delta.tables[0].changes
  guard pair[1].op is Delete(d) && pair[2].op is Insert(i) else { fail("pair") }
  d.clear()
  i.clear()
  pair.clear()
  assert_eq(b.diff(a), expect)
  assert_eq(a.diff(a, format=Patchset), Batch::new(Patchset, []))
}

///|
test "diff checks exact schema but only the requested output budget" {
  let h = cg_table([])
  let row : Array[Cell] = [Integer(1), Blob(b"large"), Null]
  let small = Snapshot::new([TableImage::new(h)], max_rows=0)
  let full = Snapshot::new([TableImage::new(h, rows=[row])])
  assert_not_eq(small, full)
  assert_eq(small.diff(full), branch_log(Insert(row)))
  assert_eq(
    replay_error(() => small.apply(branch_log(Insert(row)))),
    RowLimit(limit=0, observed=1),
  )
  for
    target in [
      Snapshot::new([]),
      Snapshot::new([TableImage::new(cg_table([], name=b"T"))]),
      Snapshot::new([TableImage::new(cg_table([], pk=b"\x03\x00\x00"))]),
      Snapshot::new([TableImage::new(h, not_null=[1])]),
      Snapshot::new([TableImage::new(h, collations=[(0, Collation::nocase())])]),
      Snapshot::new([TableImage::new(h, integer_pk=true)]),
    ] {
    let err = replay_error(() => small.diff(target))
    guard err is Invalid(e) else { fail("schema mismatch") }
    assert_eq(e.code(), SchemaMismatch)
    assert_not_eq(small, target)
  }
  for (name, column) in [(b"t", Some(0)), (b"other", None)] {
    let other = cg_table([], name~, pk=b"\x00\x01\x00")
    let target = Snapshot::new([TableImage::new(other)])
    let err = replay_error(() => small.diff(target))
    guard err is Invalid(e) else { fail("schema mismatch") }
    assert_eq(
      (e.code(), e.table_index(), e.column_index()),
      (SchemaMismatch, Some(0), column),
    )
  }
  let p = branch_log(PatchDelete([Integer(1)]), format=Patchset)
  let size = p.encode().length()
  let exact = Limits::new(
    max_bytes=size,
    max_cells=1,
    max_columns=3,
    max_tables=1,
  )
  assert_eq(full.diff(small, format=Patchset, limits=exact), p)
  for
    (limits, code) in [
      (Limits::new(max_bytes=-1), @sqlite_changeset.InvalidLimits(TotalBytes)),
      (
        Limits::new(max_bytes=size - 1),
        LimitExceeded(TotalBytes, size - 1, size),
      ),
      (Limits::new(max_cells=0), LimitExceeded(Cells, 0, 1)),
      (Limits::new(max_tables=0), LimitExceeded(Tables, 0, 1)),
      (Limits::new(max_columns=2), LimitExceeded(Columns, 2, 3)),
    ] {
    let err = replay_error(() => full.diff(small, format=Patchset, limits~))
    guard err is Invalid(e) else { fail("missing limit") }
    assert_eq(e.code(), code)
  }
  let err = replay_error(() => full.diff(small, limits=exact))
  guard err is Invalid(e) else { fail("T is larger") }
  assert_eq(e.code(), LimitExceeded(Cells, 1, 3))
  let zero = Limits::new(max_bytes=0, max_columns=0, max_cells=0, max_tables=0)
  assert_eq(full.diff(full, limits=zero).encode(), b"")
}

///|
test "strict inversion checks T storage, ignores explicit SET keys, and collapses history" {
  let old : Array[Cell] = [Integer(1), Text(b"A"), Null]
  let base = Snapshot::new([
    TableImage::new(cg_table([]), rows=[old], collations=[
      (1, Collation::nocase()),
    ]),
  ])
  let delta = cg_batch([
    cg_row(
      Update(old=[Integer(1), Text(b"A"), Undefined], new=[
        Integer(9),
        Text(b"b"),
        Undefined,
      ]),
      indirect=true,
    ),
    cg_row(
      Update(old=[Integer(1), Text(b"b"), Undefined], new=[
        Undefined,
        Text(b"c"),
        Undefined,
      ]),
    ),
  ])
  assert_eq(
    base.invert(delta),
    branch_log(
      Update(old=[Integer(1), Text(b"c"), Undefined], new=[
        Undefined,
        Text(b"A"),
        Undefined,
      ]),
    ),
  )
  let a = base.apply(delta).snapshot
  assert_eq(a.apply(base.invert(delta)).snapshot, base)
  for
    (row, col) in [
      ([Cell::real(1.0), Text(b"A"), Null], 0),
      ([Cell::Integer(1), Text(b"a"), Null], 1),
    ] {
    let stale = branch_log(Delete(row))
    assert_eq(base.apply(stale).deletes, 1)
    assert_eq(
      replay_error(() => base.invert(stale)),
      OldMismatch(table_index=0, change_index=0, column_index=col),
    )
  }
  let patch = delta.to_patchset()
  let err = replay_error(() => base.invert(patch))
  guard err is Invalid(e) else { fail("expected changeset") }
  assert_eq(e.code(), ExpectedChangeset)
  let rowid = Snapshot::new([TableImage::new(cg_table([]), integer_pk=true)])
  let real = branch_log(Insert([Cell::real(1.0), Null, Null]))
  let number = replay_error(() => rowid.invert(real))
  guard number is Invalid(invalid_key) else { fail("non-canonical rowid") }
  assert_eq(invalid_key.code(), InvalidKey)
  let limit = replay_error(() => {
    base.invert(delta, limits=Limits::new(max_cells=0))
  })
  assert_true(limit is Invalid(_))
}
