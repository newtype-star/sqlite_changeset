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
  assert_eq(cg_reject(cyclic, attempt).code(), InvalidKey)
  assert_eq(cyclic.output().tables, [])
}
