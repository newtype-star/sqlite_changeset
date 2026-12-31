///|
test "schema group interns collated keys without changing stored spelling or row order" {
  let h = cg_table([], name=b"T")
  let a = [Cell::Text(b"a"), Integer(1), Null]
  let b = [Cell::Text(b"A"), Integer(2), Null]
  let c = [Cell::Text(b"c"), Blob(b""), Null]
  let base = Snapshot::new([
    TableImage::new(h, rows=[a], collations=[(0, Collation::nocase())]),
  ])
  for format in [@sqlite_changeset.Changeset, Patchset] {
    let g = @sqlite_changeset.Changegroup::with_schema(base)
    let del = if format == Changeset {
      cg_row(Delete(a))
    } else {
      cg_row(PatchDelete([a[0]]))
    }
    let prefix = cg_batch([del, cg_row(Insert(c))], format~)
    g.add_batch(prefix)
    let insert = Batch::new(format, [{ ..h, changes: [cg_row(Insert(b))], }])
    g.add_bytes(insert.encode())
    assert_eq(
      g.output(),
      cg_batch([del, cg_row(Insert(b)), cg_row(Insert(c))], format~),
    )
    assert_eq(g.stats().output_changes, 3)
    assert_eq(base.apply(g.output()).snapshot.tables()[0].rows, [b, c])
    let extra = cg_row(Insert([Text(b"z"), Null, Null]))
    let conflict = cg_batch([extra, cg_row(Insert(a))], format~)
    let e = cg_reject(g, conflict)
    assert_eq(e.code(), SequenceConflict)
    assert_eq(e.change_index(), Some(1))
    g.add_batch(cg_batch([extra], format~))
    let reverse = if format == Changeset {
      cg_row(Delete(b))
    } else {
      cg_row(PatchDelete([b[0]]))
    }
    g.add_batch(cg_batch([reverse, cg_row(Insert(a))], format~))
    assert_eq(base.apply(g.output()).snapshot.tables()[0].rows, [
      a,
      c,
      [Text(b"z"), Null, Null],
    ])
    assert_eq(g.stats().output_changes, g.output().summarize().changes)
    assert_true(@debug.to_string(g).contains("RowTree"))
  }
}

///|
test "schema group rejects malformed keys, updates, supplied constraints and compact NaN" {
  let header = cg_table([], pk=b"\x00\x01\x00")
  let base = Snapshot::new([
    TableImage::new(header, integer_pk=true, not_null=[0, 1]),
  ])
  let g = @sqlite_changeset.Changegroup::with_schema(base)
  let nan = Cell::RealBits(0x7ff8000000000001UL)
  assert_eq(
    cg_reject(g, Batch::new(Changeset, [cg_table([], name=b"u")])).code(),
    SchemaMismatch,
  )
  assert_eq(cg_reject(g, cg_batch([])).code(), SchemaMismatch)
  for
    (op, code, col) in [
      (
        @sqlite_changeset.Insert([Null, Integer(1), Null]),
        @sqlite_changeset.InvalidField,
        0,
      ),
      (Insert([Integer(1), Cell::real(1.0), Null]), InvalidKey, 1),
      (Insert([Integer(1), nan, Null]), InvalidKey, 1),
      (Insert([Integer(1), Integer(1), nan]), InvalidField, 2),
      (
        Update(old=[Null, Integer(1), Undefined], new=[
          Integer(2),
          Undefined,
          Undefined,
        ]),
        InvalidField,
        0,
      ),
      (
        Update(old=[Integer(1), Integer(1), Undefined], new=[
          Null,
          Undefined,
          Undefined,
        ]),
        InvalidField,
        0,
      ),
      (
        Update(old=[Integer(1), Integer(1), Undefined], new=[
          Integer(2),
          Integer(1),
          Undefined,
        ]),
        InvalidUpdate,
        1,
      ),
    ] {
    let e = cg_reject(g, branch_log(op, pk=header.pk))
    assert_eq((e.code(), e.column_index()), (code, Some(col)))
  }
  let only = branch_log(
    PatchUpdate([Undefined, Integer(1), Undefined]),
    format=Patchset,
    pk=header.pk,
  )
  assert_eq(cg_reject(g, only).code(), InvalidUpdate)
  for value in [nan, Cell::real(1.0)] {
    let compact = branch_log(
      PatchDelete([value]),
      format=Patchset,
      pk=header.pk,
    )
    let e = cg_reject(g, compact)
    assert_eq((e.code(), e.column_index()), (InvalidKey, Some(1)))
  }
  let good = branch_log(
    PatchDelete([Integer(7)]),
    format=Patchset,
    pk=header.pk,
  )
  g.add_batch(good)
  assert_eq(g.output(), good)
}

///|
test "schema group checks custom key order and does not commit a broken index" {
  let h = cg_table([], pk=b"\x01")
  let mut invalid = false
  let rule = Collation::custom((x, y) => {
    if invalid && x != y {
      1
    } else {
      x.lexical_compare(y)
    }
  })
  let base = Snapshot::new([TableImage::new(h, collations=[(0, rule)])])
  let group = @sqlite_changeset.Changegroup::with_schema(
    base,
    limits=Limits::new(max_cells=2),
  )
  let a = branch_log(Insert([Text(b"a")]), pk=h.pk)
  let b = branch_log(Insert([Text(b"b")]), pk=h.pk)
  group.add_batch(a)
  invalid = true
  let e = cg_reject(group, b)
  assert_eq((e.code(), e.column_index()), (InvalidKey, Some(0)))
  invalid = false
  group.add_batch(b)
  assert_eq(cg_reject(group, b).code(), LimitExceeded(Cells, 2, 3))
  let cycle = Collation::custom((x, y) => {
    if x == y {
      0
    } else if (x[0].to_int() + 1) % 3 == y[0].to_int() % 3 {
      -1
    } else {
      1
    }
  })
  let empty = Snapshot::new([TableImage::new(h, collations=[(0, cycle)])])
  let cyclic = @sqlite_changeset.Changegroup::with_schema(empty)
  let attempt = a.concat(b).concat(branch_log(Insert([Text(b"c")]), pk=h.pk))
  let with_empty = Batch::new(Changeset, [h, h]).concat(attempt)
  let err = cg_reject(cyclic, with_empty)
  assert_eq(
    (err.code(), err.table_index(), err.change_index()),
    (InvalidKey, Some(2), None),
  )
  assert_eq(cyclic.output().tables, [])
}

///|
/// SQLite 3.53.4, three separate sessions on t(k PRIMARY KEY, v):
/// SET k=+0.0,v='B' on (-0.0,'A'), DELETE, INSERT (+0.0,'C').
/// Applying the first P changes only v. Both later locators say +0.0.
test "a patch delete locator cannot certify the original zero sign" {
  let h = cg_table([], pk=b"\x01\x00")
  let base = Snapshot::new([
    TableImage::new(h, rows=[[Cell::real(-0.0), Text(b"A")]]),
  ])
  let g = @sqlite_changeset.Changegroup::with_schema(base)
  let mut seq = base
  for
    p in [
      b"\x50\x02\x01\x00\x74\x00\x17\x00\x02\x00\x00\x00\x00\x00\x00\x00\x00\x03\x01\x42",
      b"\x50\x02\x01\x00\x74\x00\x09\x00\x02\x00\x00\x00\x00\x00\x00\x00\x00", b"\x50\x02\x01\x00\x74\x00\x12\x00\x02\x00\x00\x00\x00\x00\x00\x00\x00\x03\x01\x43",
    ] {
    g.add_bytes(p)
    seq = seq.apply(@sqlite_changeset.decode(p)).snapshot
  }
  assert_eq(seq.tables()[0].rows, [[Cell::real(0.0), Text(b"C")]])
  assert_eq(g.stats().output_changes, 2)
  assert_eq(base.apply(g.output()).snapshot, seq)
}

///|
test "all-key patch pairs preserve collated aliases and cancel unambiguous rowids" {
  let h = cg_table([], pk=b"\x02\x01")
  let original = [Cell::Text(b"ABC"), Text(b"tag ")]
  let locator = [Cell::Text(b"abc"), Text(b"tag")]
  let base = Snapshot::new([
    TableImage::new(h, rows=[original], collations=[
      (0, Collation::nocase()),
      (1, Collation::rtrim()),
    ]),
  ])
  let g = @sqlite_changeset.Changegroup::with_schema(base)
  let pair = Batch::new(Patchset, [
    { ..h, changes: [cg_row(PatchDelete(locator)), cg_row(Insert(locator))], },
  ])
  g.add_batch(pair)
  assert_eq(g.output(), pair)
  assert_eq(base.apply(g.output()).snapshot.tables()[0].rows, [locator])
  let rowid = cg_table([], pk=b"\x01")
  let ints = Snapshot::new([
    TableImage::new(rowid, rows=[[Integer(1)]], integer_pk=true),
  ])
  let identity = @sqlite_changeset.Changegroup::with_schema(ints)
  identity.add_batch(
    Batch::new(Patchset, [
      {
        ..rowid,
        changes: [
          cg_row(PatchDelete([Integer(1)])),
          cg_row(Insert([Integer(1)])),
        ],
      },
    ]),
  )
  assert_eq(identity.stats().cancellations, 1)
  assert_eq(identity.output(), Batch::new(Patchset, []))
}

///|
test "repeated groups audit a custom index once per transaction" {
  let mut comparisons = 0
  let custom = Collation::custom((a, b) => {
    comparisons += 1
    a.lexical_compare(b)
  })
  let h = cg_table([], pk=b"\x01")
  let b = Snapshot::new([TableImage::new(h, collations=[(0, custom)])])
  let g = @sqlite_changeset.Changegroup::with_schema(b)
  let n = 512
  let groups = Array::makei(n, i => {
    let value = @utf8.encode(i.to_string())
    { ..h, changes: [cg_row(Insert([Text(value)]))], }
  })
  g.add_batch(Batch::new(Changeset, groups))
  assert_eq(g.stats().output_changes, n)
  // A deliberately loose bound distinguishes one traversal plus balanced
  // insertions from a full scan of every growing prefix.
  assert_true(comparisons < n * 200)
}
