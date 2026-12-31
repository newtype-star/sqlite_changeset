///|
test "mixed choices use net T coordinates, preserve independent cells and isolate outputs" {
  let h = cg_table([], name=b"Notes")
  let untouched = TableImage::new(cg_table([], name=b"aa"))
  let row = [Cell::Integer(7), Text(b"abc"), Null]
  let base = Snapshot::new([untouched, TableImage::new(h, rows=[row])])
  fn log(a : Bytes, b : Int64) -> Batch {
    Batch::new(Changeset, [
      {
        ..h,
        changes: [
          cg_row(Update(old=row, new=[Undefined, Text(a[:]), Integer(b)])),
        ],
      },
    ])
  }
  let left = log(b"left", 1)
  let right = log(b"right", 2)
  let pending = base.reconcile(left, right)
  assert_eq(pending.pending, 2)
  assert_eq(pending.preview, base)
  assert_eq(pending.from_base, None)
  assert_eq(pending.local_diff, left)
  assert_eq(pending.remote_diff, right)
  let seen = []
  let mixed = base.reconcile(left, right, decide=(name, item) => {
    assert_eq(name, b"Notes")
    assert_eq(item.local_table_index, 0)
    assert_eq(item.remote_change_index, Some(0))
    seen.push(item)
    if item.column_index == Some(1) {
      Local
    } else {
      Remote
    }
  })
  assert_eq(seen, pending.report.conflicts)
  assert_eq(mixed.from_base, Some(log(b"left", 2)))
  assert_eq(base.apply(mixed.from_base.unwrap()).snapshot, mixed.preview)
  assert_eq(
    mixed.local_state.apply(mixed.local_state.diff(mixed.preview)).snapshot,
    mixed.preview,
  )
  assert_true(Show::to_string(mixed).contains("pending=0"))
  let aborted = replay_error(() => {
    base.reconcile(left, right, decide=(_, c) => {
      if c.column_index == Some(2) {
        fail("not in errors")
      } else {
        Local
      }
    })
  })
  assert_eq(
    aborted,
    CallbackFailed(table_index=0, change_index=Some(0), column_index=Some(2)),
  )
  let keep = base.reconcile(left, right, decide=(_, _) => KeepBase)
  assert_eq(keep.from_base.unwrap().encode(), b"")
  mixed.local_diff.tables[0].changes.clear()
  mixed.remote_diff.tables.clear()
  assert_eq(mixed.local_state, base.apply(left).snapshot)
  assert_eq(mixed.remote_state, base.apply(right).snapshot)
  assert_eq(mixed.preview, base.apply(log(b"left", 2)).snapshot)
  assert_eq(Show::to_string(@sqlite_changeset.Pending), "Pending")
}

///|
test "both patch operations use logical keys while T branches require exact old slots" {
  let row = [Cell::Text(b"abc"), Integer(1), Cell::real(-0.0)]
  let b = Snapshot::new([
    TableImage::new(cg_table([]), rows=[row], collations=[
      (0, Collation::nocase()),
    ]),
  ])
  let empty = Batch::new(Patchset, [])
  let edit = branch_log(
    PatchUpdate([Text(b"ABC"), Integer(2), Undefined]),
    format=Patchset,
  )
  let erase = branch_log(PatchDelete([Text(b"aBc")]), format=Patchset)
  let p = b.reconcile(edit, erase)
  assert_eq(p.report.conflicts.map(c => c.kind), [UpdateDelete])
  assert_eq(p.local_state.tables()[0].rows, [
    [Text(b"abc"), Integer(2), Cell::real(-0.0)],
  ])
  let keep = b.reconcile(erase, edit, decide=(_, _) => Remote)
  assert_eq(keep.report.conflicts.map(c => c.kind), [DeleteUpdate])
  assert_eq(keep.from_base, Some(p.local_diff.to_patchset()))
  let missing = branch_log(PatchDelete([Text(b"missing")]), format=Patchset)
  let err = replay_error(() => b.reconcile(empty, missing))
  assert_eq(
    err,
    OnBranch(
      remote=true,
      cause=Aborted(
        kind=NotFound,
        table_index=0,
        change_index=0,
        column_index=None,
      ),
    ),
  )
  let exact = branch_log(Delete([Text(b"ABC"), Integer(1), Cell::real(-0.0)]))
  assert_eq(
    replay_error(() => b.reconcile(exact, exact)),
    OnBranch(
      remote=false,
      cause=OldMismatch(table_index=0, change_index=0, column_index=0),
    ),
  )
  let explicit = branch_log(
    Update(old=[Text(b"abc"), Integer(1), Undefined], new=[
      Text(b"ABC"),
      Integer(2),
      Undefined,
    ]),
  )
  assert_eq(
    b.reconcile(explicit, Batch::new(Changeset, [])).preview,
    p.local_state,
  )
  let self_conflict = cg_batch([
    cg_row(Insert([Text(b"ABC"), Integer(2), Null])),
    explicit.tables[0].changes[0],
  ])
  let reject = replay_error(() => b.reconcile(explicit, self_conflict))
  assert_true(
    reject is OnBranch(remote=true, cause=Aborted(kind=KeyConflict, ..)),
  )
  let normalized = b.diff(
    b.apply(self_conflict, on_conflict=_ => Omit).snapshot,
  )
  assert_eq(b.reconcile(normalized, normalized).preview, p.local_state)
}

///|
test "composite representations are one choice, independent of declaration order" {
  let h = cg_table([], pk=b"\x00\x02\x01")
  let rules = [(1, Collation::nocase()), (2, Collation::rtrim())]
  fn table(v : Int64, x : Bytes, y : Bytes) -> Snapshot raise ReplayError {
    Snapshot::new([
      TableImage::new(h, collations=rules, rows=[
        [Integer(v), Text(x[:]), Text(y[:])],
      ]),
    ])
  }
  let b = table(0, b"a", b"b")
  let l = b.diff(table(1, b"A", b"b"))
  let r = b.diff(table(2, b"a", b"b "))
  let both = b.reconcile(l, r, decide=(_, e) => {
    if e.column_index == Some(0) {
      Local
    } else {
      Remote
    }
  })
  assert_eq(
    both.report.conflicts.map(e => {
      (e.column_index, e.local_change_index, e.remote_change_index)
    }),
    [(Some(0), Some(0), Some(0)), (Some(1), Some(0), Some(0))],
  )
  assert_eq(both.preview, table(1, b"a", b"b "))
  let one = b.reconcile(l, b.diff(table(2, b"a", b"b")), decide=(_, _) => {
    KeepBase
  })
  assert_eq(one.preview, table(0, b"A", b"b"))
  assert_eq(one.report.resolved.map(e => (e.kind, e.column_index)), [
    (DisjointUpdateAutoMerged, None),
  ])
  let swapped = b.reconcile(b.diff(table(2, b"a", b"b")), l, decide=(_, _) => {
    KeepBase
  })
  assert_eq(swapped.preview, one.preview)
  assert_eq(swapped.from_base, one.from_base)
  assert_eq(swapped.report.resolved.map(e => (e.kind, e.column_index)), [
    (DisjointUpdateAutoMerged, None),
  ])
  let same = b.reconcile(r, r)
  assert_eq(same.report.resolved.map(e => (e.kind, e.column_index)), [
    (ConvergentUpdateColumn, Some(0)),
    (ConvergentUpdateColumn, Some(2)),
  ])
  assert_eq(same.preview, table(2, b"a", b"b "))
}

///|
test "pending union can grow past quota but a completed choice must fit the baseline" {
  let row = [Cell::Integer(1), Null, Null]
  let another = [Cell::Integer(2), Null, Null]
  let h = cg_table([])
  let b = Snapshot::new([TableImage::new(h, rows=[row])], max_rows=1)
  let l = cg_batch([cg_row(Delete(row)), cg_row(Insert(another))])
  let r = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Undefined,
      Integer(1),
      Undefined,
    ]),
  )
  let pending = b.reconcile(l, r)
  assert_eq(pending.preview.tables()[0].rows, [row, another])
  assert_eq(
    pending.preview.apply(Batch::new(Changeset, [])).snapshot,
    pending.preview,
  )
  assert_eq(pending.from_base, None)
  assert_eq(b.reconcile(l, r, decide=(_, _) => Local).from_base, Some(l))
  assert_eq(
    replay_error(() => b.reconcile(l, r, decide=(_, _) => KeepBase)),
    RowLimit(limit=1, observed=2),
  )
  let empty = Snapshot::new([TableImage::new(h)], max_rows=1)
  let a = branch_log(Insert(row))
  let c = branch_log(Insert(another))
  assert_eq(
    replay_error(() => empty.reconcile(a, c)),
    RowLimit(limit=1, observed=2),
  )
  assert_eq(empty.reconcile(a, a).report.resolved.map(e => e.kind), [
    IdenticalInsert,
  ])
  let del = branch_log(Delete(row))
  assert_eq(b.reconcile(del, del).report.resolved.map(e => e.kind), [
    ConvergentDelete,
  ])
  let both = empty.reconcile(
    a,
    branch_log(Insert([Integer(1), Blob(b""), Null])),
  )
  assert_eq(both.report.conflicts.map(e => e.kind), [InsertInsert])
  assert_eq(both.preview, empty)
}

///|
/// Each branch is ordered in isolation. Cross-check their union before a
/// decision can hide the violation by dropping one of the participating keys.
fn reject_branch_order(base : Snapshot, lhs : Batch, rhs : Batch) -> Unit raise {
  let choices : Array[@sqlite_changeset.Decision] = [
    KeepBase,
    Pending,
    Local,
    Remote,
  ]
  for (l, r) in [(lhs, rhs), (rhs, lhs)] {
    for choice in choices {
      let mut asked = false
      let err = replay_error(() => {
        base.reconcile(l, r, decide=(_, _) => {
          asked = true
          choice
        })
      })
      assert_eq(err, InvalidCollation(table_index=1, column_index=0))
      assert_false(asked)
    }
  }
}

///|
test "reconcile rejects both orientations of a bridge across branch keys" {
  let first = TableImage::new(cg_table([], name=b"a"))
  let h = cg_table([], pk=b"\x01")
  let bridge = Collation::custom((x, y) => {
    if x == b"b" || y == b"b" {
      0
    } else {
      x.lexical_compare(y)
    }
  })
  let empty = Snapshot::new([
    first,
    TableImage::new(h, collations=[(0, bridge)]),
  ])
  let a = branch_log(Insert([Text(b"a")]), pk=h.pk)
  let b = branch_log(Insert([Text(b"b")]), pk=h.pk)
  let c = branch_log(Insert([Text(b"c")]), pk=h.pk)
  reject_branch_order(empty, a.concat(c), b)
  // a < b < c, but a = c. Looking up c to remove a would miss it under b.
  let collapsed = Collation::custom((x, y) => {
    if (x == b"a" && y == b"c") || (x == b"c" && y == b"a") {
      0
    } else {
      x.lexical_compare(y)
    }
  })
  let base = Snapshot::new([
    first,
    TableImage::new(h, rows=[[Text(b"b")]], collations=[(0, collapsed)]),
  ])
  reject_branch_order(base, a, c)
}

///|
test "a strict five-key cycle cannot conceal the competing insert at e" {
  // a < b < c < d < e, except d and e both precede a.
  let cycle = Collation::custom((x, y) => {
    if x == b"a" && (y == b"d" || y == b"e") {
      1
    } else if y == b"a" && (x == b"d" || x == b"e") {
      -1
    } else {
      x.lexical_compare(y)
    }
  })
  let base = Snapshot::new([
    TableImage::new(cg_table([], name=b"a")),
    TableImage::new(cg_table([]), collations=[(0, cycle)], rows=[
      [Text(b"b"), Null, Null],
      [Text(b"c"), Null, Null],
    ]),
  ])
  fn branch(k : Bytes, n : Int64) -> Batch {
    cg_batch([
      cg_row(Insert([Text(k[:]), Null, Null])),
      cg_row(Insert([Text(b"e"), Integer(n), Null])),
    ])
  }
  reject_branch_order(base, branch(b"d", 2), branch(b"a", 1))
}

///|
test "reconcile never debits a row missing from the actual search path" {
  let mut rule = Collation::nocase()
  let custom = Collation::custom((a, b) => rule.compare(a, b))
  let h = cg_table([], pk=b"\x01")
  let base = Snapshot::new([TableImage::new(h, collations=[(0, custom)])])
  let a = branch_log(Insert([Text(b"a")]), pk=h.pk)
  let b = branch_log(Insert([Text(b"A")]), pk=h.pk)
  let err = replay_error(() => {
    base.reconcile(a, b, decide=(_, _) => {
      // Break the comparator after the union audit but before rows.edit.
      rule = Collation::binary()
      KeepBase
    })
  })
  assert_eq(err, InvalidCollation(table_index=0, column_index=0))
  assert_eq(base.tables()[0].rows, [])
}

///|
test "joint input and net budgets are separate, structural errors name their branch" {
  let row = [Cell::Integer(1), Null, Null]
  let b = Snapshot::new([TableImage::new(cg_table([]), rows=[row])])
  let p = branch_log(PatchDelete([Integer(1)]), format=Patchset)
  let empty = Batch::new(Patchset, [])
  for
    (limits, code) in [
      (Limits::new(max_cells=1), @sqlite_changeset.LimitExceeded(Cells, 1, 2)),
      (Limits::new(max_cells=5), LimitExceeded(Cells, 5, 6)),
      (Limits::new(max_tables=1), LimitExceeded(Tables, 1, 2)),
      (Limits::new(max_bytes=35), LimitExceeded(TotalBytes, 35, 36)),
    ] {
    let err = replay_error(() => b.reconcile(p, p, limits~))
    guard err is Invalid(e) else { fail("expected a joint limit") }
    assert_eq(e.code(), code)
  }
  assert_eq(
    b.reconcile(p, p, limits=Limits::new(max_cells=6)).from_base,
    Some(p),
  )
  let malformed = branch_log(PatchDelete([]), format=Patchset)
  let bad = replay_error(() => b.reconcile(empty, malformed))
  assert_true(bad is OnBranch(remote=true, cause=Invalid(_)))
  let bad_left = replay_error(() => b.reconcile(malformed, empty))
  assert_true(bad_left is OnBranch(remote=false, cause=Invalid(_)))
  let mismatch = replay_error(() => {
    b.reconcile(empty, Batch::new(Changeset, []))
  })
  guard mismatch is Invalid(e) else { fail("expected mixed-format error") }
  assert_eq(e.code(), FormatMismatch)
}
