///|
test "matching inserts and deletes succeed and leave no net effect" {
  let group = @sqlite_changeset.Changegroup::new()
  let row : Array[Cell] = [Integer(1), Null, Text(b"v")]
  let input = cg_batch([cg_row(Insert(row)), cg_row(Delete(row))])
  let added = Ok(group.add_batch(input)) catch { e => Err(e) }
  assert_eq(added, Ok(()))
  assert_eq(group.output(), Batch::new(Changeset, []))
}

///|
fn replay_fixture(
  rows : Array[Array[Cell]],
  pk~ : Bytes = b"\x01\x00\x00",
  not_null~ : Array[Int32] = [],
  collations~ : Array[(Int32, @sqlite_changeset.Collation)] = [],
  max_rows? : Int32,
) -> @sqlite_changeset.Snapshot raise @sqlite_changeset.ReplayError {
  @sqlite_changeset.Snapshot::new(
    [
      @sqlite_changeset.TableImage::new(
        cg_table([], pk~),
        rows~,
        not_null~,
        collations~,
      ),
    ],
    max_rows?,
  )
}

///|
test "apply ignores the explicit new key of a changeset update" {
  let base = replay_fixture([[Integer(1), Text(b"A"), Null]])
  let edit = branch_log(
    Update(old=[Integer(1), Text(b"A"), Undefined], new=[
      Integer(2),
      Text(b"B"),
      Undefined,
    ]),
  )
  let result = base.apply(edit)
  assert_eq(result.snapshot.tables()[0].rows, [[Integer(1), Text(b"B"), Null]])
}

///|
test "nested constraint omit keeps the row displaced by a proposed replace" {
  let row : Array[Cell] = [Integer(1), Text(b"name"), Null]
  let base = replay_fixture([row], not_null=[1])
  let edit = branch_log(Insert([Integer(1), Null, Null]))
  let events : Array[@sqlite_changeset.ApplyKind] = []
  let out = base.apply(edit, on_conflict=event => {
    events.push(event.kind)
    if event.kind == KeyConflict {
      Replace
    } else {
      Omit
    }
  })
  assert_eq(events, [KeyConflict, Constraint])
  assert_eq(out.snapshot.tables()[0].rows, [row])
  assert_eq((out.conflicts, out.replaced, out.omitted), (2, 0, 1))
}

///|
test "missing rows cannot be replaced" {
  let base = replay_fixture([])
  let edit = branch_log(PatchDelete([Integer(7)]), format=Patchset)
  let result = Ok(base.apply(edit, on_conflict=_ => Replace)) catch {
    e => Err(e)
  }
  assert_true(result is Err(InvalidAction(kind=NotFound, ..)))
}

///|
test "patch locators carry no old values or storage promises" {
  let base = replay_fixture([[Integer(1), Text(b"before"), Null]])
  let edit = branch_log(
    PatchUpdate([Cell::real(1.0), Text(b"after"), Undefined]),
    format=Patchset,
  )
  let expected : Array[Array[Cell]] = [[Integer(1), Text(b"after"), Null]]
  let applied = Ok(base.apply(edit).snapshot.tables()[0].rows) catch {
    e => Err(e)
  }
  assert_eq(applied, Ok(expected))
  let merged = Ok(
    base.reconcile(edit, Batch::new(Patchset, [])).preview.tables()[0].rows,
  ) catch {
    e => Err(e)
  }
  assert_eq(merged, Ok(expected))
}

///|
test "NOCASE keeps different length keys distinct after a shared NUL" {
  let base = replay_fixture([[Text(b"a\x00x"), Null, Null]], collations=[
    (0, @sqlite_changeset.Collation::nocase()),
  ])
  let edit = branch_log(PatchDelete([Text(b"A\x00zz")]), format=Patchset)
  let out = base.apply(edit, on_conflict=_ => Omit)
  assert_eq((out.omitted, out.snapshot), (1, base))
}

///|
test "RTRIM keeps a tab significant in old nonkey values" {
  let base = replay_fixture([[Integer(1), Text(b"a\t  "), Null]], collations=[
    (1, @sqlite_changeset.Collation::rtrim()),
  ])
  let edit = branch_log(Delete([Integer(1), Text(b"a"), Null]))
  let out = base.apply(edit, on_conflict=_ => Omit)
  assert_eq((out.omitted, out.snapshot), (1, base))
}

///|
test "a real patch locator cannot delete the adjacent unrepresentable integer" {
  let base = replay_fixture([[Integer(9007199254740993L), Null, Null]])
  let edit = branch_log(
    PatchDelete([Cell::real(9007199254740992.0)]),
    format=Patchset,
  )
  let out = base.apply(edit, on_conflict=_ => Omit)
  assert_eq((out.deletes, out.omitted, out.snapshot), (0, 1, base))
}

///|
test "a nonkey zero sign alone produces a sparse patch" {
  let before = replay_fixture([
    [Integer(1), RealBits(0x8000000000000000UL), Null],
  ])
  let after = replay_fixture([[Integer(1), RealBits(0UL), Null]])
  let expected = branch_log(
    PatchUpdate([Integer(1), RealBits(0UL), Undefined]),
    format=Patchset,
  )
  assert_eq(
    @sqlite_changeset.diff_tables(before, after, format=Patchset),
    expected,
  )
}

///|
test "equivalent key representations need an adjacent delete and insert" {
  let old : Array[Cell] = [Integer(1), Text(b"old"), Null]
  let new : Array[Cell] = [Cell::real(1.0), Text(b"new"), Null]
  let before = replay_fixture([old])
  let after = replay_fixture([new])
  let expected = cg_batch([cg_row(Delete(old)), cg_row(Insert(new))])
  assert_eq(@sqlite_changeset.diff_tables(before, after), expected)
}

///|
test "a nonreflexive comparison fails even with just one text key" {
  let bad = @sqlite_changeset.Collation::custom((_, _) => 1)
  let result = Ok(
    replay_fixture([[Text(b"a"), Null, Null]], collations=[(0, bad)]),
  ) catch {
    e => Err(e)
  }
  assert_true(result is Err(InvalidCollation(..)))
}

///|
test "three pairwise antisymmetric comparisons can form a forbidden cycle" {
  // a < b < c < a, so checking only adjacent sorted keys is insufficient.
  let cycle = @sqlite_changeset.Collation::custom((x, y) => {
    if x == b"a" && y == b"c" {
      1
    } else if x == b"c" && y == b"a" {
      -1
    } else {
      x.lexical_compare(y)
    }
  })
  let rows : Array[Array[Cell]] = [
    [Text(b"a"), Null, Null],
    [Text(b"b"), Null, Null],
    [Text(b"c"), Null, Null],
  ]
  let result = Ok(replay_fixture(rows, collations=[(0, cycle)])) catch {
    e => Err(e)
  }
  assert_true(result is Err(InvalidCollation(..)))
}

///|
test "a failed later change never publishes an earlier insert" {
  let base = replay_fixture([])
  let add = cg_row(Insert([Integer(1), Text(b"value"), Null]))
  let log = Batch::new(Changeset, [cg_table([add]), cg_table([add])])
  let result = Ok(base.apply(log)) catch { e => Err(e) }
  assert_true(
    result is Err(Aborted(kind=KeyConflict, table_index=1, change_index=0, ..)),
  )
  assert_eq(base.tables()[0].rows, [])
}

///|
test "a transient extra row may disappear before the commit limit" {
  let old : Array[Cell] = [Integer(1), Null, Null]
  let new : Array[Cell] = [Integer(2), Null, Null]
  let base = replay_fixture([old], max_rows=1)
  let swap = Batch::new(Changeset, [
    cg_table([cg_row(Insert(new))]),
    cg_table([cg_row(Delete(old))]),
  ])
  let rows = Ok(base.apply(swap).snapshot.tables()[0].rows) catch {
    e => Err(e)
  }
  assert_eq(rows, Ok([new]))
}

///|
test "joint input accounting precedes cancellation on both branches" {
  let base = replay_fixture([])
  let row : Array[Cell] = [Integer(1), Null, Null]
  let log = cg_batch([cg_row(Insert(row)), cg_row(Delete(row))])
  let limits = Limits::new(max_cells=11)
  let result = Ok(base.reconcile(log, log, limits~)) catch { e => Err(e) }
  let code = match result {
    Err(Invalid(cause)) => Some(cause.code())
    _ => None
  }
  assert_eq(code, Some(LimitExceeded(Cells, 11, 12)))
}

///|
test "one decision selects a whole composite key in physical column order" {
  let pk = b"\x02\x00\x01"
  let old : Array[Cell] = [Integer(1), Null, Integer(2)]
  let lhs : Array[Cell] = [Cell::real(1.0), Null, Integer(2)]
  let remote : Array[Cell] = [Integer(1), Null, Cell::real(2.0)]
  let base = replay_fixture([old], pk~)
  fn replace(row : Array[Cell]) -> Batch {
    Batch::new(Changeset, [
      cg_table([cg_row(Delete(old)), cg_row(Insert(row))], pk~),
    ])
  }
  let out = base.reconcile(replace(lhs), replace(remote), decide=(_, _) => {
    Remote
  })
  assert_eq(out.report.conflicts.map(c => (c.kind, c.column_index)), [
    (UpdateUpdateColumn, Some(0)),
  ])
  assert_eq(out.preview.tables()[0].rows, [remote])
  assert_eq(out.from_base, Some(replace(remote)))
}

///|
test "selecting a local column retains an independent remote write" {
  let base = replay_fixture([[Integer(1), Null, Null]])
  let lhs = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Undefined,
      Text(b"L"),
      Undefined,
    ]),
  )
  let remote = branch_log(
    Update(old=[Integer(1), Null, Null], new=[Undefined, Text(b"R"), Integer(7)]),
  )
  let pending = base.reconcile(lhs, remote)
  assert_eq((pending.pending, pending.from_base), (1, None))
  let out = base.reconcile(lhs, remote, decide=(_, _) => Local)
  assert_eq(out.preview.tables()[0].rows, [[Integer(1), Text(b"L"), Integer(7)]])
}
