///|
using @sqlite_changeset {
  type Snapshot,
  type TableImage,
  type Collation,
  type ReplayError,
}

///|
fn[T] replay_error(f : () -> T raise ReplayError) -> ReplayError raise {
  let outcome = Ok(f()) catch { e => Err(e) }
  guard outcome is Err(err) else { fail("expected replay error") }
  err
}

///|
fn image_error(
  images : Array[TableImage],
  limits~ : Limits = Limits::default(),
  max_rows? : Int32,
) -> @sqlite_changeset.SessionError raise {
  let err = replay_error(() => Snapshot::new(images, limits~, max_rows?))
  guard err is Invalid(e) else { fail(Show::to_string(err)) }
  e
}

///|
test "snapshot owns only the original header and normalized immutable rows" {
  let h = cg_table([cg_row(Insert([]))], name=b"aa", pk=b"\x03\x00\x01")
  let rules = [
    (2, Collation::rtrim()),
    (1, Collation::binary()),
    (0, Collation::nocase()),
  ]
  let rows : Array[Array[Cell]] = [
    [Text(b"z"), Blob(b""), Integer(1)],
    [Text(b"_"), Text(b"xxabczz"[2:5]), Integer(1)],
    [Text(b"a"), Integer(1), Integer(0)],
  ]
  let image = TableImage::new(h, rows~, collations=rules, not_null=[2, 1, 0])
  let short = TableImage::new(cg_table([], name=b"Z"))
  let s = Snapshot::new([short, image])
  let copy = s.tables()
  assert_eq(copy[0].rows, [rows[2], rows[1], rows[0]])
  assert_eq(copy[0].collations, [
    (0, Collation::nocase()),
    (2, Collation::rtrim()),
  ])
  assert_eq(copy[0].not_null, [1])
  assert_eq(copy[0].header.changes, [])
  let expected = Snapshot::new([copy[0], short], max_rows=3)
  h.changes.push(cg_row(Delete([])))
  image.not_null.clear()
  rules.clear()
  rows[0].clear()
  rows.clear()
  copy[0].header.changes.push(cg_row(Insert([])))
  copy[0].rows[0][0] = Null
  copy[0].not_null.clear()
  copy[0].collations.clear()
  assert_eq(s, expected)
  assert_eq(s.tables(), expected.tables())
  assert_eq(s.tables()[0].rows[1][1], Text(b"abc"))
  assert_eq(s.tables()[0].header.changes, [])
  assert_not_eq(s, Snapshot::new([]))
  assert_not_eq(s, Snapshot::new([short, TableImage::new(h)]))
  assert_true(Show::to_string(s.tables()[0]).contains("rows=3"))
  assert_eq(Show::to_string(s), @debug.to_string(s))
}

///|
test "input coordinates, repeated metadata, malformed rows and earliest duplicate" {
  let h = cg_table([])
  let z = TableImage::new(cg_table([], name=b"z"))
  for i in [-1, 3] {
    for
      img in [
        TableImage::new(h, not_null=[i]),
        TableImage::new(h, collations=[(i, Collation::binary())]),
      ] {
      let e = image_error([z, img])
      assert_eq(e.code(), InvalidColumns)
      assert_eq(e.table_index(), Some(1))
      assert_eq(e.column_index(), Some(i))
    }
  }
  for
    img in [
      TableImage::new(h, not_null=[0, 0]),
      TableImage::new(h, collations=[
        (0, Collation::binary()),
        (0, Collation::nocase()),
      ]),
    ] {
    assert_eq(image_error([img]).code(), InvalidColumns)
  }
  assert_eq(
    image_error([z, TableImage::new(cg_table([], name=b"Z"))]).code(),
    SchemaMismatch,
  )
  assert_eq(
    image_error([TableImage::new(cg_table([], pk=b"\x01\x02"), integer_pk=true)]).code(),
    InvalidPrimaryKey,
  )
  let wrong = image_error([z, TableImage::new(h, rows=[[Null]])])
  assert_eq(
    (wrong.code(), wrong.table_index(), wrong.change_index()),
    (WrongWidth, Some(1), Some(0)),
  )
  for key in [Cell::Undefined, Null, Cell::real(1.0), Blob(b""), Text(b"7")] {
    let err = image_error([
      TableImage::new(h, rows=[[key, Null, Null]], integer_pk=true),
    ])
    assert_eq(err.code(), InvalidKey)
    assert_eq(err.column_index(), Some(0))
  }
  for x in [Cell::Undefined, Null] {
    let err = image_error([
      TableImage::new(h, rows=[[Integer(2), x, Null]], not_null=[1]),
    ])
    assert_eq(err.code(), InvalidField)
    assert_eq(err.column_index(), Some(1))
  }
  let dup = TableImage::new(
    h,
    rows=[
      [Text(b"b"), Null, Null],
      [Integer(1), Null, Null],
      [Text(b"B"), Null, Null],
      [Cell::real(1.0), Null, Null],
    ],
    collations=[(0, Collation::nocase())],
  )
  assert_eq(
    replay_error(() => Snapshot::new([z, dup])),
    DuplicateKey(table_index=1, change_index=2),
  )
}

///|
test "custom checks reject asymmetric signs, non-reflexive and cyclic keys" {
  let h = cg_table([], pk=b"\x01")
  let rows : Array[Array[Cell]] = [[Text(b"a")], [Text(b"b")], [Text(b"c")]]
  let bad = [
    Collation::custom((_, _) => 1),
    Collation::custom((a, b) => if a == b { 0 } else { 1 }),
    Collation::custom((a, b) => {
      if a == b {
        0
      } else if (a[0].to_int() + 1) % 3 == b[0].to_int() % 3 {
        -1
      } else {
        1
      }
    }),
  ]
  for rule in bad {
    let image = TableImage::new(h, rows~, collations=[(0, rule)])
    assert_eq(
      replay_error(() => Snapshot::new([image])),
      InvalidCollation(table_index=0, column_index=0),
    )
  }
  let mut reverse = false
  let custom = Collation::custom((a, b) => {
    if reverse {
      b.lexical_compare(a)
    } else {
      a.lexical_compare(b)
    }
  })
  let s = Snapshot::new([TableImage::new(h, rows~, collations=[(0, custom)])])
  let unchanged = s.tables()
  reverse = true
  // An integer insert changes the root without comparing the existing TEXTs.
  let err = replay_error(() => {
    s.apply(branch_log(Insert([Integer(1)]), pk=h.pk))
  })
  assert_eq(err, InvalidCollation(table_index=0, column_index=0))
  assert_eq(s.tables(), unchanged)
}

///|
test "image quotas charge empty headers and exact all-insert images across tables" {
  let row : Array[Cell] = [Integer(7), Text(b"v"), Blob(b"")]
  let h = cg_table([])
  let z = cg_table([], name=b"zz")
  let images = [TableImage::new(h, rows=[row]), TableImage::new(z)]
  let size = Batch::new(Changeset, [cg_table([cg_row(Insert(row))]), z])
    .encode()
    .length()
  let tight = Limits::new(
    max_bytes=size,
    max_cells=3,
    max_columns=3,
    max_tables=2,
  )
  let s = Snapshot::new(images, limits=tight, max_rows=1)
  assert_eq(s, Snapshot::new(images))
  assert_eq(
    image_error(images, limits=Limits::new(max_bytes=size - 1)).code(),
    LimitExceeded(TotalBytes, size - 1, size),
  )
  assert_eq(
    image_error(images, limits=Limits::new(max_bytes=size - 9)).code(),
    LimitExceeded(TotalBytes, size - 9, size - 8),
  )
  assert_eq(
    image_error(images, limits=Limits::new(max_columns=2)).code(),
    LimitExceeded(Columns, 2, 3),
  )
  assert_eq(
    image_error(images, limits=Limits::new(max_cells=2), max_rows=1).code(),
    LimitExceeded(Cells, 2, 3),
  )
  assert_eq(
    image_error(images, limits=Limits::new(max_tables=1)).code(),
    LimitExceeded(Tables, 1, 2),
  )
  assert_eq(
    image_error([], limits=Limits::new(max_cells=-1)).code(),
    InvalidLimits(Cells),
  )
  assert_eq(
    replay_error(() => Snapshot::new([], max_rows=-1)),
    InvalidRowLimit(-1),
  )
  assert_eq(
    replay_error(() => Snapshot::new(images, max_rows=0)),
    RowLimit(limit=0, observed=1),
  )
  let zero = Limits::new(max_bytes=0, max_cells=0, max_columns=0, max_tables=0)
  assert_eq(Snapshot::new([], limits=zero).tables(), [])
  let inserted = cg_row(Insert([Integer(8), Null, Null]))
  let removed = cg_row(Delete(row))
  let err = replay_error(() => s.apply(cg_batch([inserted])))
  assert_eq(err, RowLimit(limit=1, observed=2))
  assert_true(Show::to_string(err).contains("RowLimit"))
  let replaced = s.apply(cg_batch([inserted, removed]))
  assert_eq(replaced.snapshot.tables()[0].rows, [[Integer(8), Null, Null]])
  let more = branch_log(Insert([Integer(7), Text(b"vv"), Blob(b"")]))
  let over = replay_error(() => s.apply(more, on_conflict=_ => Replace))
  guard over is Invalid(e) else { fail("missing byte quota error") }
  assert_eq(e.code(), LimitExceeded(TotalBytes, size, size + 1))
  assert_eq(s, Snapshot::new(images))
}

///|
test "shared-root diff checks a single custom key once and replay skips unchanged roots" {
  let mut invalid = false
  let mut calls = 0
  let dynamic = Collation::custom((a, b) => {
    calls += 1
    if invalid {
      1
    } else {
      a.lexical_compare(b)
    }
  })
  let h = cg_table([], pk=b"\x01\x02")
  let s = Snapshot::new([
    TableImage::new(h, rows=[[Text(b"p"), Text(b"x")]], collations=[
      (0, Collation::custom((a, b) => a.lexical_compare(b))),
      (1, dynamic),
    ]),
  ])
  calls = 0
  assert_eq(s.diff(s).tables, [])
  assert_eq(calls, 1)
  calls = 0
  assert_eq(s.apply(Batch::new(Changeset, [])).snapshot, s)
  let add = branch_log(Insert([Integer(1), Integer(2)]), pk=h.pk)
  assert_eq(s.apply(add, filter=_ => false).filtered, 1)
  assert_eq(calls, 0)
  invalid = true
  let err = replay_error(() => s.diff(s))
  assert_eq(err, InvalidCollation(table_index=0, column_index=1))
  assert_eq(replay_error(() => s.apply(add)), err)
}

///|
test "a broken custom prefix takes precedence over an ordered tie-break column" {
  let broken = Collation::custom((a, b) => {
    if (a == b"a" && b == b"c") || (a == b"c" && b == b"a") {
      0
    } else {
      a.lexical_compare(b)
    }
  })
  let h = cg_table([], pk=b"\x00\x02\x01")
  let t = TableImage::new(
    h,
    collations=[
      (1, Collation::custom((a, b) => a.lexical_compare(b))),
      (2, broken),
    ],
    rows=[
      [Null, Text(b"z"), Text(b"a")],
      [Null, Text(b"m"), Text(b"b")],
      [Null, Text(b"a"), Text(b"c")],
    ],
  )
  assert_eq(
    replay_error(() => Snapshot::new([t])),
    InvalidCollation(table_index=0, column_index=2),
  )
  let group = @sqlite_changeset.Changegroup::with_schema(
    Snapshot::new([TableImage::new(h, collations=t.collations)]),
  )
  let input = { ..h, changes: t.rows.map(row => cg_row(Insert(row))), }
  let e = cg_reject(group, Batch::new(Changeset, [h, input]))
  assert_eq(
    (e.code(), e.table_index(), e.column_index()),
    (InvalidKey, Some(1), Some(2)),
  )
}

///|
test "a custom locator cannot bridge two distinct stored keys" {
  // Each snapshot on its own is ordered. The shared comparison claims
  // a = b = c, but a < c. Neither lookup nor a replacement is unambiguous.
  let rule = Collation::custom((x, y) => {
    if x == b"b" || y == b"b" {
      0
    } else {
      x.lexical_compare(y)
    }
  })
  let h = cg_table([], pk=b"\x01")
  fn make(
    rows : Array[Array[Cell]],
  ) -> Snapshot raise @sqlite_changeset.ReplayError {
    Snapshot::new([TableImage::new(h, rows~, collations=[(0, rule)])])
  }
  let both = make([[Text(b"a")], [Text(b"c")]])
  let single = make([[Text(b"b")]])
  let expected : @sqlite_changeset.ReplayError = InvalidCollation(
    table_index=0,
    column_index=0,
  )
  assert_eq(replay_error(() => both.diff(single)), expected)
  assert_eq(replay_error(() => single.diff(both)), expected)
  let ambiguous = branch_log(
    PatchDelete([Text(b"b")]),
    format=Patchset,
    pk=h.pk,
  )
  assert_eq(replay_error(() => both.apply(ambiguous)), expected)
  let group = @sqlite_changeset.Changegroup::with_schema(both)
  group.add_batch(make([]).diff(both, format=Patchset))
  let e = cg_reject(group, ambiguous)
  assert_eq(
    (e.code(), e.change_index(), e.column_index()),
    (InvalidKey, Some(0), Some(0)),
  )
}

///|
test "a three-key custom cycle spanning two ordered images fails before export" {
  let rule = Collation::custom((a, b) => {
    if a == b {
      0
    } else if (a[0].to_int() + 1) % 3 == b[0].to_int() % 3 {
      -1
    } else {
      1
    }
  })
  let h = cg_table([], pk=b"\x01")
  let before = Snapshot::new([
    TableImage::new(h, rows=[[Text(b"a")], [Text(b"b")]], collations=[(0, rule)]),
  ])
  let after = Snapshot::new([
    TableImage::new(h, rows=[[Text(b"c")]], collations=[(0, rule)]),
  ])
  let e = replay_error(() => before.diff(after, format=Patchset))
  assert_eq(e, InvalidCollation(table_index=0, column_index=0))
}

///|
test "ambiguous lookups report the offending custom column in physical coordinates" {
  let h = cg_table([], pk=b"\x00\x01\x02")
  let ambiguous = Collation::custom((a, b) => {
    if a == b"b" || b == b"b" {
      0
    } else {
      a.lexical_compare(b)
    }
  })
  let schema = TableImage::new(h, collations=[
    (1, Collation::custom((a, b) => a.lexical_compare(b))),
    (2, ambiguous),
  ])
  let empty = Snapshot::new([schema])
  let populated = Snapshot::new([
    TableImage::new(h, collations=schema.collations, rows=[
      [Null, Text(b"same"), Text(b"a")],
      [Null, Text(b"same"), Text(b"c")],
    ]),
  ])
  let request = branch_log(
    PatchDelete([Text(b"same"), Text(b"b")]),
    format=Patchset,
    pk=h.pk,
  )
  assert_eq(
    replay_error(() => populated.apply(request)),
    InvalidCollation(table_index=0, column_index=2),
  )
  let group = @sqlite_changeset.Changegroup::with_schema(empty)
  group.add_batch(empty.diff(populated, format=Patchset))
  assert_eq(cg_reject(group, request).column_index(), Some(2))
}
