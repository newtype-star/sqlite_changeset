///|
test "commit diagnostics follow selected groups that changed the tree" {
  let cycle = Collation::custom((x, y) => {
    if x == b"a" && y == b"c" {
      1
    } else if x == b"c" && y == b"a" {
      -1
    } else {
      x.lexical_compare(y)
    }
  })
  let z = cg_table([], name=b"z", pk=b"\x01")
  let image = TableImage::new(z, rows=[[Text(b"a")], [Text(b"b")]], collations=[
    (0, cycle),
  ])
  let base = Snapshot::new([image, TableImage::new(cg_table([], name=b"a"))])
  let add = { ..z, changes: [cg_row(Insert([Text(b"c")]))], }
  let log = Batch::new(Changeset, [add])
  let empty = Batch::new(Changeset, [])
  let expected : ReplayError = InvalidCollation(table_index=0, column_index=0)
  assert_eq(replay_error(() => base.apply(log)), expected)
  assert_eq(replay_error(() => base.invert(log)), expected)
  assert_eq(
    replay_error(() => base.reconcile(log, empty)),
    OnBranch(remote=false, cause=expected),
  )
  assert_eq(
    replay_error(() => base.reconcile(empty, log)),
    OnBranch(remote=true, cause=expected),
  )
  let single = Snapshot::new([image])
  let skip = { ..add, raw_name: b"skip", }
  // The first group is filtered out, the next is empty, and the final
  // duplicate INSERT is omitted. Only group 2 changed the root.
  let filtered = Batch::new(Changeset, [skip, z, add, add])
  let err = replay_error(() => {
    single.apply(filtered, filter=name => name == b"z", on_conflict=_ => Omit)
  })
  assert_eq(err, InvalidCollation(table_index=2, column_index=0))
  assert_eq(single.tables()[0].rows, image.rows)
}

///|
test "filter skips empty groups and interleaves callbacks with each selected segment" {
  let base = Snapshot::new([TableImage::new(cg_table([]))])
  let dup = cg_row(Insert([Integer(1), Text(b"v"), Null]))
  let nan = cg_row(Insert([RealBits(0x7ff8000000000001UL), Null, Null]))
  let key = cg_row(
    Update(old=[Integer(1), Undefined, Undefined], new=[
      Integer(2),
      Undefined,
      Undefined,
    ]),
  )
  let bad = cg_table([nan, key], name=b"u")
  let input = Batch::new(Changeset, [
    cg_table([], name=b"t"),
    cg_table([dup], name=b"T"),
    cg_table([], name=b"u"),
    cg_table([dup]),
    bad,
    cg_table([dup]),
  ])
  let trail : Array[Bytes] = []
  let out = @sqlite_changeset.apply(
    base,
    input,
    filter=name => {
      trail.push(name)
      name != b"u"
    },
    on_conflict=e => {
      assert_eq(e.kind, KeyConflict)
      assert_eq(e.current, Some([Integer(1), Text(b"v"), Null]))
      assert_true(e.table_index == 3 || e.table_index == 5)
      assert_true(Show::to_string(e).contains("KeyConflict"))
      trail.push(b"!")
      Omit
    },
  )
  assert_eq(trail, [b"T", b"!", b"u", b"t", b"!"])
  assert_eq(
    (out.filtered, out.conflicts, out.inserts, out.omitted),
    (2, 2, 1, 2),
  )
  assert_true(Show::to_string(out).contains("filtered"))
  let missing = replay_error(() => base.apply(input, on_conflict=_ => Omit))
  guard missing is Invalid(e) else { fail("missing table") }
  assert_eq((e.code(), e.table_index()), (SchemaMismatch, Some(4)))
  let schema = replay_error(() => {
    base.apply(
      branch_log(PatchDelete([Integer(1)]), pk=b"\x00\x01", format=Patchset),
    )
  })
  guard schema is Invalid(err) else { fail("mismatched pk") }
  assert_eq((err.code(), err.column_index()), (SchemaMismatch, Some(0)))
  let filtered = replay_error(() => {
    base.apply(input, filter=_ => fail("private"))
  })
  assert_eq(
    filtered,
    CallbackFailed(table_index=1, change_index=None, column_index=None),
  )
  assert_false(Show::to_string(filtered).contains("private"))
  let mut ran = false
  let malformed = Batch::new(Changeset, [
    cg_table([dup]),
    cg_table([cg_row(Insert([]))]),
  ])
  let invalid = replay_error(() => {
    base.apply(malformed, filter=_ => {
      ran = true
      false
    })
  })
  assert_true(invalid is Invalid(_))
  assert_false(ran)
  let excess = replay_error(() => {
    base.apply(input, limits=Limits::new(max_cells=1), filter=_ => false)
  })
  assert_true(excess is Invalid(_))
}

///|
test "callbacks never see the locked input or alter the candidate of a second conflict" {
  let original : Array[Cell] = [Integer(1), Text(b"ok"), Null]
  let base = Snapshot::new([
    TableImage::new(cg_table([]), rows=[original], not_null=[1]),
  ])
  let bad = cg_row(Insert([Integer(1), Null, Null]))
  let next = cg_row(Insert([Integer(2), Text(b"yes"), Null]))
  let input = cg_batch([bad, next])
  let events : Array[@sqlite_changeset.ApplyKind] = []
  let out = base.apply(
    input,
    filter=_ => {
      input.tables[0].changes.clear()
      input.tables.clear()
      true
    },
    on_conflict=e => {
      events.push(e.kind)
      assert_eq(e.incoming, bad)
      guard e.incoming.op is Insert(row) else { fail("expected insert") }
      row[1] = Text(b"forged")
      if e.kind == KeyConflict {
        let current = e.current.unwrap()
        current[0] = Undefined
        current.clear()
        Replace
      } else {
        assert_eq(e.current, None)
        assert_eq(e.column_index, Some(1))
        Omit
      }
    },
  )
  assert_eq(events, [KeyConflict, Constraint])
  assert_eq(
    (out.replaced, out.omitted, out.conflicts, out.inserts),
    (0, 1, 2, 1),
  )
  assert_eq(base.tables()[0].rows, [original])
  assert_eq(out.snapshot.tables()[0].rows, [
    original,
    [Integer(2), Text(b"yes"), Null],
  ])
  let update = cg_row(
    Update(old=[Integer(1), Text(b"old"), Undefined], new=[
      Undefined,
      Null,
      Undefined,
    ]),
  )
  let err = replay_error(() => {
    base.apply(cg_batch([next, update]), on_conflict=e => {
      if e.kind == Data {
        Replace
      } else {
        fail("private")
      }
    })
  })
  assert_eq(
    err,
    CallbackFailed(table_index=0, change_index=Some(1), column_index=Some(1)),
  )
  let illegal = replay_error(() => {
    base.apply(cg_batch([update]), on_conflict=_ => Replace)
  })
  assert_eq(
    illegal,
    InvalidAction(kind=Constraint, table_index=0, change_index=0),
  )
  let aborted = replay_error(() => base.apply(cg_batch([next, update])))
  assert_eq(
    aborted,
    Aborted(kind=Data, table_index=0, change_index=1, column_index=Some(1)),
  )
  assert_eq(base.tables()[0].rows, [original])
  assert_eq(Show::to_string(@sqlite_changeset.Abort), "Abort")
}

///|
test "updates use logical data comparison, preserve keys, and observe earlier writes" {
  let current : Array[Cell] = [Text(b"ab"), Text(b"old "), Integer(7)]
  let base = Snapshot::new([
    TableImage::new(cg_table([]), rows=[current], collations=[
      (0, Collation::nocase()),
      (1, Collation::rtrim()),
    ]),
  ])
  let write = cg_row(
    Update(old=[Text(b"AB"), Text(b"old"), Cell::real(7.0)], new=[
      Text(b"XY"),
      Text(b"new"),
      Null,
    ]),
  )
  let stale = cg_row(
    Update(old=[Text(b"ab"), Text(b"wrong"), Undefined], new=[
      Undefined,
      Blob(b""),
      Undefined,
    ]),
  )
  let omitted = base.apply(cg_batch([write, stale]), on_conflict=e => {
    assert_eq(e.kind, Data)
    assert_eq(e.current, Some([Text(b"ab"), Text(b"new"), Null]))
    assert_true(Show::to_string(e).contains("column[1]"))
    Omit
  })
  assert_eq((omitted.updates, omitted.omitted), (1, 1))
  let forced = base.apply(cg_batch([write, stale]), on_conflict=_ => Replace)
  assert_eq(forced.snapshot.tables()[0].rows, [[Text(b"ab"), Blob(b""), Null]])
  assert_eq((forced.updates, forced.replaced, forced.conflicts), (2, 1, 1))
  let deletion = cg_row(Delete(current))
  let out = forced.snapshot.apply(cg_batch([deletion]), on_conflict=_ => Replace)
  assert_eq(out.snapshot.tables()[0].rows, [])
  assert_eq((out.deletes, out.replaced), (1, 1))
  let put = cg_row(Insert([Text(b"AB"), Text(b"old "), Integer(7)]))
  let changed = base.apply(cg_batch([put]), on_conflict=_ => Replace)
  assert_not_eq(changed.snapshot, base)
  assert_eq(changed.snapshot.tables()[0].rows[0][0], Text(b"AB"))
  assert_eq((changed.inserts, changed.deletes, changed.replaced), (1, 0, 1))
  let gone = cg_row(PatchDelete([Text(b"AB")]))
  let missing = replay_error(() => {
    base.apply(cg_batch([gone, gone], format=Patchset), on_conflict=_ => Replace)
  })
  assert_eq(
    missing,
    InvalidAction(kind=NotFound, table_index=0, change_index=1),
  )
}

///|
test "key-only edits, ignored SET keys, nan and compact delete columns" {
  let h = cg_table([], pk=b"\x00\x02\x00\x01")
  let row : Array[Cell] = [Null, Text(b"k"), Integer(1), Blob(b"x")]
  let b = Snapshot::new([TableImage::new(h, rows=[row])])
  let nan = Cell::RealBits(0x7ff8000000000001UL)
  let err = replay_error(() => {
    b.apply(
      branch_log(PatchDelete([Text(b"k"), nan]), pk=h.pk, format=Patchset),
    )
  })
  assert_eq(
    err,
    UnsupportedNumber(table_index=0, change_index=0, column_index=3),
  )
  let deleted = b.apply(
    branch_log(PatchDelete([Text(b"k"), Blob(b"x")]), pk=h.pk, format=Patchset),
  )
  assert_eq(deleted.deletes, 1)
  let old : Array[Cell] = [Undefined, Text(b"k"), Undefined, Blob(b"x")]
  let only = branch_log(
    Update(old~, new=[Undefined, nan, Undefined, Undefined]),
    pk=h.pk,
  )
  let patch = branch_log(PatchUpdate(old), format=Patchset, pk=h.pk)
  for batch in [only, patch] {
    assert_eq(
      replay_error(() => b.apply(batch)),
      KeyOnlyUpdate(format=batch.format, table_index=0, change_index=0),
    )
    assert_eq(b.apply(batch, filter=_ => false).filtered, 1)
  }
  old[0] = Null
  let ignored = branch_log(
    Update(old~, new=[Text(b"new"), nan, Undefined, Undefined]),
    pk=h.pk,
  )
  assert_eq(b.apply(ignored).snapshot.tables()[0].rows[0][1], Text(b"k"))
  let bad = branch_log(
    Update(old~, new=[nan, Undefined, Undefined, Undefined]),
    pk=h.pk,
  )
  assert_eq(
    replay_error(() => b.apply(bad)),
    UnsupportedNumber(table_index=0, change_index=0, column_index=0),
  )
}

///|
test "rowid aliases normalize only lossless numbers in the open real range" {
  let h = cg_table([], pk=b"\x00\x01")
  let b = Snapshot::new([TableImage::new(h, integer_pk=true)])
  let put = Batch::new(Changeset, [
    {
      ..h,
      changes: [
        cg_row(Insert([Null, Cell::real(1.0)])),
        cg_row(Insert([Null, RealBits(0x8000000000000000UL)])),
        cg_row(Insert([Null, Integer(-9223372036854775808L)])),
      ],
    },
  ])
  let a = b.apply(put).snapshot
  assert_eq(a.tables()[0].rows, [
    [Null, Integer(-9223372036854775808L)],
    [Null, Integer(0)],
    [Null, Integer(1)],
  ])
  for
    k in [
      Cell::real(1.25),
      RealBits(0xc3e0000000000000UL),
      RealBits(0x43e0000000000000UL),
      RealBits(0x7ff0000000000000UL),
      Text(b"1"),
      Blob(b"1"),
    ] {
    let insert = branch_log(Insert([Null, k]), pk=h.pk)
    assert_eq(
      replay_error(() => a.apply(insert)),
      UnsupportedNumber(table_index=0, change_index=0, column_index=1),
    )
    let del = branch_log(PatchDelete([k]), pk=h.pk, format=Patchset)
    assert_eq(
      replay_error(() => a.apply(del)),
      Aborted(kind=NotFound, table_index=0, change_index=0, column_index=None),
    )
    assert_eq(a.apply(del, on_conflict=_ => Omit).omitted, 1)
  }
  let del = branch_log(PatchDelete([Cell::real(1.0)]), pk=h.pk, format=Patchset)
  assert_eq(a.apply(del).deletes, 1)
}
