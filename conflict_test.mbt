///|
using @sqlite_changeset {
  type ConflictKind,
  type ConflictPolicy,
  merge_three_way,
  analyze_conflicts,
}

///|
fn branch_log(
  op : @sqlite_changeset.Op,
  format~ : @sqlite_changeset.Format = Changeset,
  pk~ : Bytes = b"\x01\x00\x00",
  indirect~ : Bool = false,
) -> Batch {
  Batch::new(format, [{ raw_name: b"t", pk, changes: [{ op, indirect, }], }])
}

///|
fn expect_merge_failure(
  lhs : Batch,
  rhs : Batch,
  policy : ConflictPolicy,
  code~ : @sqlite_changeset.ErrorCode = MergeConflict,
) -> @sqlite_changeset.SessionError raise {
  let outcome = Ok(merge_three_way(lhs, rhs, policy~)) catch { e => Err(e) }
  guard outcome is Err(error) else { fail("unexpected successful merge") }
  assert_eq(error.code(), code)
  assert_eq(error.offset(), None)
  error
}

///|
test "T disjoint updates combine both original and final masks" {
  let lhs = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Undefined,
      Text(b"B"),
      Undefined,
    ]),
    indirect=true,
  )
  let rhs = branch_log(
    Update(old=[Integer(1), Undefined, Blob(b"\x00\xff")], new=[
      Undefined,
      Undefined,
      Null,
    ]),
  )
  let merged = merge_three_way(lhs, rhs, policy=AbortOnConflict)
  assert_eq(merged.report, analyze_conflicts(lhs, rhs))
  assert_eq(merged.report.conflicts, [])
  assert_eq(merged.report.resolved.map(c => c.kind), [DisjointUpdateAutoMerged])
  assert_eq(
    merged.batch,
    branch_log(
      Update(old=[Integer(1), Null, Blob(b"\x00\xff")], new=[
        Undefined,
        Text(b"B"),
        Null,
      ]),
    ),
  )
  assert_eq(merge_three_way(rhs, lhs, policy=PreferLocal), merged)
  let before = lhs.detach()
  guard merged.batch.tables[0].changes[0].op is Update(old~, new~) else {
    fail("expected one merged update")
  }
  old[1] = Integer(2)
  new[1] = Integer(3)
  assert_eq(lhs, before)
}

///|
test "T preferences change only disputed columns and keep old evidence" {
  let pk = b"\x01\x00\x00\x00\x00\x00"
  let lhs = branch_log(
    Update(old=[Integer(1), Null, Null, Null, Null, Undefined], new=[
      Undefined,
      Text(b"x"),
      Integer(2),
      Blob(b""),
      Text(b"a"),
      Undefined,
    ]),
    pk~,
    indirect=true,
  )
  let rhs = branch_log(
    Update(old=[Integer(1), Null, Null, Null, Undefined, Null], new=[
      Undefined,
      Blob(b"x"),
      Integer(3),
      Blob(b""),
      Undefined,
      Text(b"b"),
    ]),
    pk~,
    indirect=true,
  )
  let report = analyze_conflicts(lhs, rhs)
  assert_eq(report.conflicts.map(c => (c.kind, c.column_index)), [
    (UpdateUpdateColumn, Some(1)),
    (UpdateUpdateColumn, Some(2)),
  ])
  assert_eq(report.resolved.map(c => (c.kind, c.column_index)), [
    (ConvergentUpdateColumn, Some(3)),
  ])
  let preflight = lhs.detach()
  let err = expect_merge_failure(lhs, rhs, AbortOnConflict)
  assert_eq(
    (err.table_index(), err.change_index(), err.column_index()),
    (Some(0), Some(0), Some(1)),
  )
  assert_eq(lhs, preflight)
  for
    (policy, first, second) in [
      (ConflictPolicy::PreferLocal, Cell::Text(b"x"), Cell::Integer(2)),
      (PreferRemote, Blob(b"x"), Integer(3)),
    ] {
    let result = merge_three_way(lhs, rhs, policy~)
    assert_eq(result.report, report)
    assert_eq(
      result.batch,
      branch_log(
        Update(old=[Integer(1), Null, Null, Null, Null, Null], new=[
          Undefined,
          first,
          second,
          Blob(b""),
          Text(b"a"),
          Text(b"b"),
        ]),
        pk~,
        indirect=true,
      ),
    )
  }
}

///|
test "P sparse updates never count key fields as writes" {
  let pk = b"\x02\x00\x01\x00"
  let format = @sqlite_changeset.Format::Patchset
  let lhs = branch_log(
    PatchUpdate([Integer(1), Text(b"v"), Blob(b"k"), Undefined]),
    format~,
    pk~,
  )
  let rhs = branch_log(
    PatchUpdate([Cell::real(1.0), Undefined, Blob(b"k"), Null]),
    format~,
    pk~,
  )
  let merged = merge_three_way(lhs, rhs, policy=AbortOnConflict)
  assert_eq(
    merged.batch,
    branch_log(
      PatchUpdate([Integer(1), Text(b"v"), Blob(b"k"), Null]),
      format~,
      pk~,
    ),
  )
  assert_eq(merged.report.resolved.map(c => c.kind), [DisjointUpdateAutoMerged])
  let overlap = merge_three_way(merged.batch, lhs, policy=AbortOnConflict)
  assert_eq(overlap.batch, merged.batch)
  assert_eq(overlap.report.resolved.map(c => (c.kind, c.column_index)), [
    (ConvergentUpdateColumn, Some(1)),
  ])
  let other = branch_log(
    PatchUpdate([Integer(1), Blob(b"v"), Blob(b"k"), Undefined]),
    format~,
    pk~,
  )
  let choice = merge_three_way(merged.batch, other, policy=PreferRemote)
  assert_eq(
    choice.batch,
    branch_log(
      PatchUpdate([Integer(1), Blob(b"v"), Blob(b"k"), Null]),
      format~,
      pk~,
    ),
  )
  assert_eq(choice.report.conflicts.map(c => c.column_index), [Some(1)])
  let deletion = branch_log(PatchDelete([Integer(1), Blob(b"k")]), format~, pk~)
  assert_eq(merge_three_way(lhs, deletion, policy=PreferRemote).batch, deletion)
  assert_eq(analyze_conflicts(deletion, rhs).conflicts[0].kind, DeleteUpdate)
}

///|
test "T and P whole-row choices, convergence and incompatible base existence" {
  for format in [@sqlite_changeset.Format::Changeset, Patchset] {
    let insert : @sqlite_changeset.Op = Insert([Integer(1), Text(b"v"), Null])
    let different : @sqlite_changeset.Op = Insert([Integer(1), Text(b"w"), Null])
    let update : @sqlite_changeset.Op = match format {
      Changeset =>
        Update(old=[Integer(1), Text(b"v"), Undefined], new=[
          Undefined,
          Text(b"w"),
          Undefined,
        ])
      Patchset => PatchUpdate([Integer(1), Text(b"w"), Undefined])
    }
    let remove : @sqlite_changeset.Op = match format {
      Changeset => Delete([Integer(1), Text(b"v"), Null])
      Patchset => PatchDelete([Integer(1)])
    }
    for
      (op, kind) in [
        (insert, ConflictKind::IdenticalInsert),
        (remove, ConvergentDelete),
      ] {
      let lhs = branch_log(op, format~, indirect=true)
      let rhs = branch_log(op, format~)
      let merged = merge_three_way(lhs, rhs, policy=AbortOnConflict)
      assert_eq(merged.batch, rhs)
      assert_eq(merged.report.conflicts, [])
      assert_eq(merged.report.resolved.map(c => c.kind), [kind])
    }
    for
      (left, right, kind) in [
        (insert, different, ConflictKind::InsertInsert),
        (update, remove, UpdateDelete),
        (remove, update, DeleteUpdate),
      ] {
      let lhs = branch_log(left, format~, indirect=true)
      let rhs = branch_log(right, format~)
      let report = analyze_conflicts(lhs, rhs)
      assert_eq(report.conflicts.map(c => (c.kind, c.column_index)), [
        (kind, None),
      ])
      assert_eq(report.resolved, [])
      ignore(expect_merge_failure(lhs, rhs, AbortOnConflict))
      assert_eq(merge_three_way(lhs, rhs, policy=PreferLocal).batch, lhs)
      assert_eq(merge_three_way(lhs, rhs, policy=PreferRemote).batch, rhs)
    }
    for
      (left, right, kind) in [
        (insert, update, ConflictKind::InsertUpdate),
        (update, insert, UpdateInsert),
        (insert, remove, InsertDelete),
        (remove, insert, DeleteInsert),
      ] {
      let lhs = branch_log(left, format~)
      let rhs = branch_log(right, format~)
      assert_eq(analyze_conflicts(lhs, rhs).conflicts.map(c => c.kind), [kind])
      for policy in [ConflictPolicy::AbortOnConflict, PreferLocal, PreferRemote] {
        ignore(expect_merge_failure(lhs, rhs, policy))
      }
    }
  }
}

///|
test "T contradictory prior values reject every policy even if writes agree" {
  let a = branch_log(
    Update(old=[Integer(1), Integer(9), Undefined], new=[
      Undefined,
      Null,
      Undefined,
    ]),
  )
  let b = branch_log(
    Update(old=[Integer(1), Cell::real(9.0), Undefined], new=[
      Undefined,
      Null,
      Undefined,
    ]),
  )
  let del_a = branch_log(Delete([Integer(1), Integer(9), Text(b"z")]))
  let del_b = branch_log(Delete([Integer(1), Cell::real(9.0), Text(b"z")]))
  for (lhs, rhs) in [(a, b), (a, del_b), (del_a, b), (del_a, del_b)] {
    let report = analyze_conflicts(lhs, rhs)
    assert_eq(report.resolved, [])
    assert_eq(report.conflicts.map(c => (c.kind, c.column_index)), [
      (BaselineMismatch, Some(1)),
    ])
    for policy in [ConflictPolicy::AbortOnConflict, PreferLocal, PreferRemote] {
      assert_eq(expect_merge_failure(lhs, rhs, policy).column_index(), Some(1))
    }
  }
}

///|
test "T spelling writes use the old identity and participate in column decisions" {
  let lhs = branch_log(
    Update(old=[Text(b"Ada"), Undefined, Undefined], new=[
      Text(b"ADA"),
      Undefined,
      Undefined,
    ]),
  )
  let rhs = branch_log(
    Update(old=[Text(b"Ada"), Null, Undefined], new=[
      Undefined,
      Integer(2),
      Undefined,
    ]),
  )
  let combined = merge_three_way(lhs, rhs, policy=AbortOnConflict)
  assert_eq(
    combined.batch,
    branch_log(
      Update(old=[Text(b"Ada"), Null, Undefined], new=[
        Text(b"ADA"),
        Integer(2),
        Undefined,
      ]),
    ),
  )
  let rename = branch_log(
    Update(old=[Text(b"Ada"), Undefined, Undefined], new=[
      Text(b"ada"),
      Undefined,
      Undefined,
    ]),
  )
  let remote_wins = merge_three_way(combined.batch, rename, policy=PreferRemote)
  assert_eq(
    remote_wins.batch,
    branch_log(
      Update(old=[Text(b"Ada"), Null, Undefined], new=[
        Text(b"ada"),
        Integer(2),
        Undefined,
      ]),
    ),
  )
  assert_eq(remote_wins.report.conflicts.map(c => (c.kind, c.column_index)), [
    (UpdateUpdateColumn, Some(0)),
  ])
}

///|
test "new composite key formed across branches cannot capture another row" {
  let pk = b"\x02\x00\x01"
  let lhs = branch_log(
    Update(old=[Text(b"A"), Undefined, Text(b"B")], new=[
      Text(b"a"),
      Undefined,
      Undefined,
    ]),
    pk~,
  )
  let rhs = branch_log(
    Update(old=[Text(b"A"), Undefined, Text(b"B")], new=[
      Undefined,
      Undefined,
      Text(b"b"),
    ]),
    pk~,
  )
  let result = merge_three_way(lhs, rhs, policy=AbortOnConflict)
  assert_eq(
    result.batch,
    branch_log(
      Update(old=[Text(b"A"), Undefined, Text(b"B")], new=[
        Text(b"a"),
        Undefined,
        Text(b"b"),
      ]),
      pk~,
    ),
  )
  rhs.tables[0].changes.push({
    indirect: false,
    op: Insert([Text(b"a"), Null, Text(b"b")]),
  })
  let report = analyze_conflicts(lhs, rhs)
  assert_eq(
    report.conflicts.map(c => {
      (c.kind, c.local_change_index, c.remote_change_index)
    }),
    [(BaselineMismatch, Some(0), Some(1))],
  )
  ignore(expect_merge_failure(lhs, rhs, PreferRemote))
  ignore(expect_merge_failure(rhs, lhs, PreferLocal))
}

///|
test "two updates cannot rename different original rows to the same key" {
  let lhs = branch_log(
    Update(old=[Text(b"ab"), Undefined, Undefined], new=[
      Text(b"AB"),
      Undefined,
      Undefined,
    ]),
  )
  let rhs = branch_log(
    Update(old=[Text(b"aB"), Undefined, Undefined], new=[
      Text(b"AB"),
      Undefined,
      Undefined,
    ]),
  )
  assert_eq(analyze_conflicts(lhs, rhs).conflicts[0].kind, BaselineMismatch)
  ignore(expect_merge_failure(lhs, rhs, PreferLocal))
}

///|
test "schema includes every PK ordinal, even when the key mask agrees" {
  let lhs = branch_log(
    Insert([Integer(1), Integer(2), Null]),
    pk=b"\x02\x01\x00",
  )
  let reversed = branch_log(
    Insert([Integer(1), Integer(2), Null]),
    pk=b"\x01\x02\x00",
  )
  let wider = branch_log(
    Insert([Integer(1), Integer(2), Null, Null]),
    pk=b"\x02\x01\x00\x00",
  )
  for (rhs, col) in [(reversed, 0), (wider, 3)] {
    let event = analyze_conflicts(lhs, rhs).conflicts[0]
    assert_eq(event.kind, SchemaMismatch)
    assert_eq(
      (event.local_change_index, event.remote_change_index, event.column_index),
      (None, None, Some(col)),
    )
    for policy in [ConflictPolicy::AbortOnConflict, PreferLocal, PreferRemote] {
      let err = expect_merge_failure(lhs, rhs, policy, code=SchemaMismatch)
      assert_eq(
        (err.table_index(), err.change_index(), err.column_index()),
        (Some(0), None, Some(col)),
      )
    }
  }
}

///|
test "normalized locations, case-folded table groups and stable output order" {
  let first : Change = { indirect: false, op: Insert([Integer(9), Null]), }
  let second : Change = { indirect: false, op: Insert([Integer(10), Null]), }
  let start : Change = {
    indirect: true,
    op: Update(old=[Integer(1), Text(b"A")], new=[Undefined, Text(b"B")]),
  }
  let finish : Change = {
    indirect: false,
    op: Update(old=[Integer(1), Text(b"B")], new=[Undefined, Text(b"C")]),
  }
  let pk = b"\x01\x00"
  let lhs = Batch::new(Changeset, [
    { raw_name: b"L", pk, changes: [first], },
    { raw_name: b"MiX\xff", pk, changes: [first, start], },
    { raw_name: b"mix\xff", pk, changes: [finish], },
  ])
  let rhs = Batch::new(Changeset, [
    { raw_name: b"MIX\xff", pk, changes: [start, second], },
    { raw_name: b"R", pk, changes: [second], },
  ])
  let result = merge_three_way(lhs, rhs, policy=PreferLocal)
  assert_eq(result.report.conflicts.length(), 1)
  let c = result.report.conflicts[0]
  assert_eq((c.local_table_index, c.local_change_index), (1, Some(1)))
  assert_eq((c.remote_table_index, c.remote_change_index), (0, Some(0)))
  assert_eq((c.kind, c.column_index), (UpdateUpdateColumn, Some(1)))
  assert_eq(result.batch.tables.map(t => t.raw_name), [b"L", b"MiX\xff", b"R"])
  assert_eq(result.batch.tables[1].changes, [
    first,
    {
      indirect: false,
      op: Update(old=[Integer(1), Text(b"A")], new=[Undefined, Text(b"C")]),
    },
    second,
  ])
  let before = rhs.detach()
  result.batch.tables[2].changes.clear()
  guard result.batch.tables[1].changes[2].op is Insert(copy) else {
    fail("missing insert")
  }
  copy[1] = Integer(42)
  assert_eq(rhs, before)
}

///|
test "joint input budget is charged before cancellation, even for identical logs" {
  // Each insertion occupies a 7-byte table header and a 13-byte change.
  let a = branch_log(Insert([Integer(1), Null, Null]))
  let both = Limits::new(max_bytes=40, max_cells=6, max_tables=2, max_columns=3)
  assert_eq(merge_three_way(a, a, policy=AbortOnConflict, limits=both).batch, a)
  for
    (limits, expected) in [
      (
        Limits::new(max_bytes=39),
        @sqlite_changeset.LimitExceeded(TotalBytes, 39, 40),
      ),
      (Limits::new(max_cells=5), LimitExceeded(Cells, 5, 6)),
      (Limits::new(max_tables=1), LimitExceeded(Tables, 1, 2)),
      (Limits::new(max_columns=2), LimitExceeded(Columns, 2, 3)),
    ] {
    let result = Ok(analyze_conflicts(a, a, limits~)) catch { e => Err(e) }
    guard result is Err(e) else { fail("budget not enforced") }
    assert_eq(e.code(), expected)
    assert_eq(e.table_index(), Some(0))
  }
  let cancelled = a.detach()
  cancelled.tables[0].changes.push({
    indirect: false,
    op: Delete([Integer(1), Null, Null]),
  })
  let result = Ok(
    merge_three_way(cancelled, a, policy=PreferLocal, limits=both),
  ) catch {
    e => Err(e)
  }
  guard result is Err(e) else { fail("cancelled input escaped budget") }
  assert_true(e.code() is LimitExceeded(_, _, _))
  assert_eq(merge_three_way(cancelled, a, policy=AbortOnConflict).batch, a)
}

///|
test "empty formats remain distinct and invalid branch sequences fail atomically" {
  let p = Batch::new(Patchset, [])
  let t = Batch::new(Changeset, [])
  assert_eq(merge_three_way(p, p, policy=PreferLocal).batch, p)
  ignore(expect_merge_failure(t, p, PreferRemote, code=FormatMismatch))
  let invalid = branch_log(Insert([Integer(1), Null, Null]))
  invalid.tables[0].changes.push({
    indirect: true,
    op: Insert([Integer(1), Null, Integer(2)]),
  })
  let before = invalid.detach()
  let error = expect_merge_failure(
    t,
    invalid,
    PreferRemote,
    code=SequenceConflict,
  )
  assert_eq(error.change_index(), Some(1))
  assert_eq(invalid, before)
}

///|
test "convergent T writes reproduce the fixed SQLite changeset exactly" {
  let bytes = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"
  let edit = @sqlite_changeset.decode(bytes)
  let merged = merge_three_way(edit, edit, policy=AbortOnConflict)
  assert_eq(merged.report.resolved.map(c => (c.kind, c.column_index)), [
    (ConvergentUpdateColumn, Some(1)),
  ])
  assert_eq(merged.batch.encode(), bytes)
}

///|
test "diagnostics expose decisions and locations without logging row values" {
  let lhs = branch_log(Insert([Integer(888881), Integer(777772), Null]))
  let rhs = branch_log(Insert([Integer(888881), Integer(666663), Null]))
  let policy = ConflictPolicy::PreferLocal
  let merged = merge_three_way(lhs, rhs, policy~)
  let item = merged.report.conflicts[0]
  assert_eq(Show::to_string(policy), "PreferLocal")
  assert_eq(Show::to_string(item.kind), "InsertInsert")
  assert_true(Show::to_string(merged).contains("report"))
  for
    text in [
      Show::to_string(item),
      Show::to_string(merged.report),
      Show::to_string(merged),
      Show::to_string(expect_merge_failure(lhs, rhs, AbortOnConflict)),
    ] {
    assert_false(text.contains("888881"))
    assert_false(text.contains("777772"))
    assert_false(text.contains("666663"))
  }
}

///|
fn contradictory_key(lhs : Batch, rhs : Batch, column : Int32) -> Unit raise {
  for (a, b) in [(lhs, rhs), (rhs, lhs)] {
    let report = analyze_conflicts(a, b)
    assert_eq(report.resolved, [])
    assert_eq(report.conflicts.map(c => (c.kind, c.column_index)), [
      (BaselineMismatch, Some(column)),
    ])
    for policy in [ConflictPolicy::AbortOnConflict, PreferLocal, PreferRemote] {
      assert_eq(expect_merge_failure(a, b, policy).column_index(), Some(column))
    }
  }
}

///|
test "numeric locators never excuse contradictory old storage or a causal update" {
  fn deletion(key : Cell) -> Change {
    cg_row(Delete([key, Null, Null]))
  }
  fn replace(a : Cell, b : Cell) -> Batch {
    cg_batch([deletion(a), cg_row(Insert([b, Null, Null]))])
  }
  for
    (a, b) in [
      (Cell::Integer(1), Cell::real(1.0)),
      (Cell::real(-0.0), Cell::real(0.0)),
    ] {
    let lhs = branch_log(
      Update(old=[a, Null, Undefined], new=[Undefined, Integer(3), Undefined]),
    )
    let rhs = branch_log(
      Update(old=[b, Undefined, Null], new=[Undefined, Undefined, Integer(4)]),
    )
    contradictory_key(lhs, rhs, 0)
    contradictory_key(cg_batch([deletion(a)]), cg_batch([deletion(b)]), 0)
    contradictory_key(replace(a, b), replace(b, a), 0)
    contradictory_key(replace(a, b), rhs, 0)
    contradictory_key(
      replace(a, b).to_patchset(),
      replace(b, a).to_patchset(),
      0,
    )
  }
}

///|
test "no secondary target error after the same row failed its baseline" {
  let lhs = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Integer(2),
      Integer(3),
      Undefined,
    ]),
  )
  let rhs = cg_batch([
    cg_row(Delete([Integer(1), Integer(9), Null])),
    cg_row(Insert([Integer(2), Null, Null])),
  ])
  contradictory_key(lhs, rhs, 1)
}

///|
test "an unresolved move does not claim the preferred key until that policy is chosen" {
  fn rename(target : Int64) -> Change {
    cg_row(
      Update(old=[Integer(1), Undefined, Undefined], new=[
        Integer(target),
        Undefined,
        Undefined,
      ]),
    )
  }
  let del = cg_row(Delete([Integer(1), Null, Null]))
  let two = cg_row(Insert([Integer(2), Null, Null]))
  let three = cg_row(Insert([Integer(3), Null, Null]))
  let clash = cg_batch([rename(2)])
  let stay = cg_batch([rename(1)])
  for (a, b) in [(clash, stay), (stay, clash)] {
    assert_eq(analyze_conflicts(a, b).conflicts.map(c => c.kind), [
      UpdateUpdateColumn,
    ])
  }
  for
    (safe, kind, reverse) in [
      (
        cg_batch([del, two]),
        ConflictKind::UpdateDelete,
        ConflictKind::DeleteUpdate,
      ),
      (cg_batch([rename(3), two]), UpdateUpdateColumn, UpdateUpdateColumn),
    ] {
    for
      (a, b, expected, good, bad) in [
        (
          clash,
          safe,
          kind,
          ConflictPolicy::PreferRemote,
          ConflictPolicy::PreferLocal,
        ),
        (safe, clash, reverse, PreferLocal, PreferRemote),
      ] {
      let neutral = analyze_conflicts(a, b)
      assert_eq(neutral.conflicts.map(c => c.kind), [expected])
      assert_eq(merge_three_way(a, b, policy=good).batch, safe)
      for policy in [ConflictPolicy::AbortOnConflict, bad] {
        let reports = []
        let failed = Ok(
          merge_three_way(a, b, policy~, on_conflict=r => reports.push(r)),
        ) catch {
          e => Err(e)
        }
        guard failed is Err(e) else {
          fail("accepted a disputed or blocked move")
        }
        assert_eq(e.code(), MergeConflict)
        assert_eq(reports.length(), 1)
        if policy == AbortOnConflict {
          assert_eq(reports[0], neutral)
        } else {
          assert_eq(reports[0].conflicts.map(c => c.kind), [
            expected,
            BaselineMismatch,
          ])
          let hit = reports[0].conflicts[1]
          assert_eq(
            (hit.local_change_index, hit.remote_change_index),
            if bad == PreferLocal {
              (Some(0), Some(1))
            } else {
              (Some(1), Some(0))
            },
          )
          assert_eq(
            (e.change_index(), e.column_index()),
            (hit.local_change_index, Some(0)),
          )
        }
      }
    }
  }
  let first = cg_batch([rename(2), three])
  let second = cg_batch([rename(3), two])
  for (a, b) in [(first, second), (second, first)] {
    assert_eq(analyze_conflicts(a, b).conflicts.map(c => c.kind), [
      UpdateUpdateColumn,
      BaselineMismatch,
    ])
    ignore(expect_merge_failure(a, b, PreferRemote))
    ignore(expect_merge_failure(a, b, PreferLocal))
  }
}

///|
test "collision columns use the first logical move even with a repeated composite key" {
  let pk = b"\x02\x00\x01"
  let lhs = branch_log(
    Update(old=[Integer(1), Undefined, Integer(2)], new=[
      Cell::real(1.0),
      Undefined,
      Integer(3),
    ]),
    pk~,
  )
  let rhs = branch_log(Insert([Integer(1), Null, Integer(3)]), pk~)
  contradictory_key(lhs, rhs, 2)
  let other = branch_log(
    Update(old=[Integer(4), Undefined, Integer(3)], new=[
      Integer(1),
      Undefined,
      Undefined,
    ]),
    pk~,
  )
  let a = analyze_conflicts(lhs, other).conflicts
  let b = analyze_conflicts(other, lhs).conflicts
  assert_eq(a, b)
  assert_eq(a.map(c => c.kind), [BaselineMismatch])
}

///|
fn check_shared_moves(
  n : Int32,
  occupied : Bool,
  blocked : Array[Int32],
) -> Unit raise {
  fn branch(values : Array[Cell], key : Int64) -> Batch {
    let rows = Array::makei(n, i => {
      let k = i.to_int64()
      cg_row(
        Update(old=[Integer(k), Integer(9 + k), Integer(19 + k)], new=values),
      )
    })
    if occupied {
      rows.push(cg_row(Insert([Integer(key), Integer(12), Integer(22)])))
    }
    Batch::new(Changeset, [cg_table(rows, pk=b"\x01\x02\x03")])
  }
  let a = branch([Integer(3), Integer(12), Undefined], 4)
  let b = branch([Integer(4), Undefined, Integer(22)], 3)
  for (lhs, rhs) in [(a, b), (b, a)] {
    let report = analyze_conflicts(lhs, rhs)
    let collisions = report.conflicts.filter(c => c.kind == BaselineMismatch)
    assert_eq(
      report.conflicts.filter(c => c.kind == UpdateUpdateColumn).length(),
      n,
    )
    assert_eq(
      collisions.map(c => {
        (c.local_change_index, c.remote_change_index, c.column_index)
      }),
      blocked.map(i => (Some(i), Some(i), Some(0))),
    )
    let reports = []
    let outcome = Ok(
      merge_three_way(lhs, rhs, policy=AbortOnConflict, on_conflict=r => {
        reports.push(r)
      }),
    ) catch {
      e => Err(e)
    }
    guard outcome is Err(e) else { fail("accepted colliding moves") }
    assert_eq(e.code(), MergeConflict)
    assert_eq(reports, [report])
    ignore(expect_merge_failure(lhs, rhs, PreferRemote))
    ignore(expect_merge_failure(lhs, rhs, PreferLocal))
  }
}

///|
test "two disputed moves share one pair of free destinations" {
  check_shared_moves(2, false, [1])
}

///|
test "each move colliding with two occupied destinations is reported" {
  check_shared_moves(2, true, [0, 1])
}

///|
test "only the first of three moves can claim the same free destinations" {
  check_shared_moves(3, false, [1, 2])
}

///|
test "a disputed move can collide with different rows under the two preferences" {
  fn branch(keys : Array[Int64], left : Bool) -> Batch {
    let rows = keys.mapi((i, k) => {
      let n = i.to_int64()
      let after : Array[Cell] = if left {
        [Integer(k), Integer(13), Undefined]
      } else {
        [Integer(k), Undefined, Integer(23)]
      }
      cg_row(
        Update(
          old=[Integer(n + 1), Integer(n + 10), Integer(n + 20)],
          new=after,
        ),
      )
    })
    Batch::new(Changeset, [cg_table(rows, pk=b"\x01\x02\x03")])
  }
  let a = branch([4, 4, 5], true)
  let b = branch([6, 7, 6], false)
  for (l, r) in [(a, b), (b, a)] {
    let collisions = analyze_conflicts(l, r).conflicts.filter(c => {
      c.kind == BaselineMismatch
    })
    assert_eq(
      collisions.map(c => {
        (c.local_change_index, c.remote_change_index, c.column_index)
      }),
      [(Some(0), Some(0), Some(0))],
    )
    ignore(expect_merge_failure(l, r, PreferLocal))
    ignore(expect_merge_failure(l, r, PreferRemote))
  }
}

///|
test "a fixed composite destination is blocked by different moves under either preference" {
  fn shift(k : Int64, x : Cell, y : Cell) -> Change {
    cg_row(Update(old=[Integer(k), Integer(k * 10)], new=[x, y]))
  }
  fn packet(rows : Array[Change]) -> Batch {
    Batch::new(Changeset, [cg_table(rows, pk=b"\x01\x02")])
  }
  for i in 0..<3 {
    fn other(k : Int64) -> Change {
      match i {
        0 => shift(k, Integer(k + 5), Integer(43))
        1 => shift(k, Integer(k), Integer(k * 10))
        _ => cg_row(Delete([Integer(k), Integer(k * 10)]))
      }
    }
    // Row 3 combines into (4, 42). Row 1 takes that destination only
    // under PreferLocal and row 2 only under PreferRemote.
    let a = packet([
      shift(1, Integer(4), Integer(42)),
      other(2),
      shift(3, Undefined, Integer(42)),
    ])
    let b = packet([
      other(1),
      shift(2, Integer(4), Integer(42)),
      shift(3, Integer(4), Undefined),
    ])
    for (l, r) in [(a, b), (b, a)] {
      let collisions = analyze_conflicts(l, r).conflicts.filter(c => {
        c.kind == BaselineMismatch
      })
      assert_eq(
        collisions.map(c => {
          (c.local_change_index, c.remote_change_index, c.column_index)
        }),
        [(Some(2), Some(2), Some(0))],
      )
      ignore(expect_merge_failure(l, r, PreferLocal))
      ignore(expect_merge_failure(l, r, PreferRemote))
    }
    b.tables[0].changes[1] = shift(2, Integer(4), Integer(41))
    assert_false(
      analyze_conflicts(a, b).conflicts.any(c => c.kind == BaselineMismatch),
    )
    ignore(merge_three_way(a, b, policy=PreferRemote))
    ignore(expect_merge_failure(a, b, PreferLocal))
  }
  // Each preference can also fail on a different source. There is then
  // no single blocked row to blame in the policy-independent report.
  let a = packet([
    shift(1, Integer(3), Integer(30)),
    shift(2, Integer(5), Integer(50)),
    cg_row(Insert([Integer(4), Integer(40)])),
  ])
  let b = packet([
    shift(1, Integer(6), Integer(60)),
    shift(2, Integer(4), Integer(40)),
    cg_row(Insert([Integer(3), Integer(30)])),
  ])
  assert_false(
    analyze_conflicts(a, b).conflicts.any(c => c.kind == BaselineMismatch),
  )
  ignore(expect_merge_failure(a, b, PreferLocal))
  ignore(expect_merge_failure(a, b, PreferRemote))
}
