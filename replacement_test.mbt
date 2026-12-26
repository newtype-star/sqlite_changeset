///|
test "typed key replacement stays atomic across later edits, failed adds and deletions" {
  let before = cg_row(Delete([Integer(1), Null, Integer(3)]))
  let fresh = cg_row(Insert([Cell::real(1.0), Text(b"A"), Integer(3)]))
  let edit = cg_row(
    Update(old=[Cell::real(1.0), Text(b"A"), Undefined], new=[
      Undefined,
      Text(b"B"),
      Undefined,
    ]),
  )
  let after = cg_row(Insert([Cell::real(1.0), Text(b"B"), Integer(3)]))
  let gone = cg_row(Delete([Cell::real(1.0), Text(b"B"), Integer(3)]))
  for patch in [false, true] {
    fn log(rows : Array[Change]) -> Batch raise SessionError {
      let t = cg_batch(rows)
      if patch {
        t.to_patchset()
      } else {
        t
      }
    }
    let g = @sqlite_changeset.Changegroup::new()
    g.add_batch(log([before]))
    g.add_bytes(log([fresh]).encode())
    g.add_batch(log([edit]))
    assert_eq(g.output(), log([before, after]))
    assert_eq(g.stats().output_changes, 2)
    assert_eq(g.encode(), g.output().encode())
    let copy = g.output()
    if copy.tables[0].changes[1].op is Insert(row) {
      row[0] = Integer(12)
    }
    assert_eq(g.output(), log([before, after]))
    let bad = cg_reject(g, log([gone, gone]))
    assert_eq(bad.code(), SequenceConflict)
    assert_eq(g.stats().output_changes, 2)
    g.add_batch(log([gone]))
    assert_eq(g.output(), log([before]))
    assert_eq(g.stats().output_changes, 1)
  }
}

///|
test "a replacement followed by a logical move normalizes to one stable update" {
  let before = cg_row(Delete([Integer(1), Text(b"A"), Null]))
  let fresh = cg_row(Insert([Cell::real(1.0), Text(b"A"), Null]))
  let rename = cg_row(
    Update(old=[Cell::real(1.0), Text(b"A"), Undefined], new=[
      Text(b"X"),
      Text(b"B"),
      Undefined,
    ]),
  )
  let expected = cg_batch([
    cg_row(
      Update(old=[Integer(1), Text(b"A"), Undefined], new=[
        Text(b"X"),
        Text(b"B"),
        Undefined,
      ]),
    ),
  ])
  let original = @sqlite_changeset.Changegroup::new()
  original.add_batch(cg_batch([before, fresh]))
  original.add_batch(cg_batch([rename]))
  assert_eq(original.output(), expected)
  assert_eq(original.stats().output_changes, 1)
  let replay = @sqlite_changeset.Changegroup::new()
  replay.add_bytes(original.encode())
  assert_eq(replay.output(), expected)
  for group in [original, replay] {
    let stale = cg_batch([cg_row(Insert([Integer(1), Text(b"C"), Null]))])
    assert_eq(cg_reject(group, stale).code(), SequenceConflict)
    group.add_batch(cg_batch([cg_row(Delete([Text(b"X"), Text(b"B"), Null]))]))
    assert_eq(group.output(), cg_batch([before]))
    assert_eq(group.stats().output_changes, 1)
  }
}

///|
test "a numerically equal patch locator never overwrites an inserted key" {
  let initial = cg_row(Insert([Integer(1), Null, Integer(3)]))
  let edit = cg_row(PatchUpdate([Cell::real(1.0), Text(b"A"), Undefined]))
  let g = @sqlite_changeset.Changegroup::new()
  g.add_batch(cg_batch([initial, edit], format=Patchset))
  assert_eq(
    g.output().tables[0].changes[0].op,
    Insert([Integer(1), Text(b"A"), Integer(3)]),
  )
}

///|
test "merge carries replacement evidence and physical row positions on both sides" {
  let del = cg_row(Delete([Integer(0), Null, Text(b"X")]))
  let new = cg_row(Insert([Cell::real(0.0), Null, Text(b"X")]))
  let replacement = cg_batch([del, new])
  let edit = branch_log(
    Update(old=[Integer(0), Null, Undefined], new=[
      Undefined,
      Integer(3),
      Undefined,
    ]),
  )
  let other = cg_row(Insert([Integer(1), Integer(7), Null]))
  let point = cg_row(Insert([Integer(1), Integer(8), Null]))
  for (lhs, rhs) in [(replacement, edit), (edit, replacement)] {
    let merged = merge_three_way(lhs, rhs, policy=AbortOnConflict)
    assert_eq(merged.report.conflicts.length(), 0)
    assert_eq(
      merged.batch,
      cg_batch([del, cg_row(Insert([Cell::real(0.0), Integer(3), Text(b"X")]))]),
    )
  }
  let a = cg_batch([del, new, other])
  let b = cg_batch([point])
  for (l, r) in [(a, b), (a.to_patchset(), b.to_patchset())] {
    assert_eq(analyze_conflicts(l, r).conflicts[0].local_change_index, Some(2))
    assert_eq(analyze_conflicts(r, l).conflicts[0].remote_change_index, Some(2))
    assert_eq(merge_three_way(l, r, policy=PreferLocal).batch, l)
    let ordered = cg_batch([other, del, new])
    assert_eq(
      merge_three_way(r, l, policy=PreferRemote).batch,
      if l.format == Patchset {
        ordered.to_patchset()
      } else {
        ordered
      },
    )
  }
  let plus = replacement.to_patchset()
  let minus = cg_batch([
    del,
    cg_row(Insert([Cell::real(-0.0), Null, Text(b"X")])),
  ]).to_patchset()
  let report = analyze_conflicts(plus, minus)
  assert_eq(report.conflicts[0].column_index, Some(0))
  assert_eq(merge_three_way(plus, minus, policy=PreferRemote).batch, minus)
  let diff = merge_three_way(edit.to_patchset(), plus, policy=PreferLocal)
  assert_eq(
    diff.batch.tables[0].changes[1].op,
    Insert([Cell::real(0.0), Integer(3), Text(b"X")]),
  )
}

///|
test "inversion keeps unrelated identities in place and reverses numeric replacement runs" {
  let rows = [
    cg_row(Insert([Integer(4), Null, Null])),
    cg_row(Delete([Integer(1), Null, Null])),
    cg_row(Insert([Cell::real(1.0), Null, Null])),
    cg_row(Delete([Cell::real(1.0), Null, Null])),
    cg_row(Insert([Integer(1), Null, Integer(8)])),
    cg_row(
      Update(old=[Integer(2), Null, Undefined], new=[
        Undefined,
        Integer(9),
        Undefined,
      ]),
    ),
  ]
  let t = cg_batch(rows)
  assert_eq(t.invert().invert(), t)
  assert_eq(
    t.invert().tables[0].changes[1].op,
    Delete([Integer(1), Null, Integer(8)]),
  )
}

///|
test "two patch replacements compare the original compact keys in physical column order" {
  fn replace(old : Array[Cell], a : Cell, b : Cell) -> Batch {
    Batch::new(Patchset, [
      cg_table(
        [cg_row(PatchDelete(old)), cg_row(Insert([a, Text(b"v"), b]))],
        pk=b"\x02\x00\x01",
      ),
    ])
  }
  let old : Array[Cell] = [Integer(1), Integer(2)]
  let x = Cell::real(1.0)
  let y = Cell::real(2.0)
  let a = replace(old, x, Integer(2))
  let b = replace(old, Integer(1), y)
  let expected = replace(old, x, y)
  for (l, r) in [(a, b), (b, a)] {
    let report = analyze_conflicts(l, r)
    assert_eq(report.conflicts, [])
    assert_eq(report.resolved.map(c => (c.kind, c.column_index)), [
      (ConvergentUpdateColumn, Some(1)),
    ])
    for policy in [ConflictPolicy::AbortOnConflict, PreferLocal, PreferRemote] {
      assert_eq(merge_three_way(l, r, policy~).batch, expected)
    }
  }
  assert_eq(analyze_conflicts(a, a).resolved.map(c => c.column_index), [
    Some(0),
    Some(1),
  ])
  contradictory_key(a, replace([Integer(1), y], Integer(1), Integer(2)), 2)
  let remove = branch_log(PatchDelete(old), format=Patchset, pk=b"\x02\x00\x01")
  assert_eq(merge_three_way(remove, b, policy=PreferRemote).batch, b)
  assert_eq(merge_three_way(b, remove, policy=PreferRemote).batch, remove)
  let other = branch_log(
    PatchDelete([Integer(1), y]),
    format=Patchset,
    pk=b"\x02\x00\x01",
  )
  contradictory_key(remove, other, 2)
  contradictory_key(b, other, 2)
}

///|
test "moving a retyped composite key leaves unrelated writes to the other branch" {
  let pk = b"\x01\x02\x00"
  let old : Array[Cell] = [Integer(1), Integer(2), Text(b"keep")]
  let real = Cell::real(1.0)
  let lhs = Batch::new(Changeset, [
    cg_table(
      [
        cg_row(Delete(old)),
        cg_row(Insert([real, Integer(2), Text(b"keep")])),
        cg_row(
          Update(old=[real, Integer(2), Undefined], new=[
            Undefined,
            Integer(3),
            Undefined,
          ]),
        ),
      ],
      pk~,
    ),
  ])
  let g = @sqlite_changeset.Changegroup::new()
  g.add_batch(lhs)
  assert_eq(g.stats().output_changes, 1)
  assert_eq(
    g.output(),
    branch_log(
      Update(old=[Integer(1), Integer(2), Undefined], new=[
        real,
        Integer(3),
        Undefined,
      ]),
      pk~,
    ),
  )
  let replay = @sqlite_changeset.Changegroup::new()
  replay.add_bytes(g.encode())
  assert_eq(replay.output(), g.output())
  let remote = branch_log(
    Update(old~, new=[Undefined, Undefined, Text(b"remote")]),
    pk~,
  )
  let report = analyze_conflicts(lhs, remote)
  assert_eq(report.conflicts, [])
  assert_eq(report.resolved.map(c => c.kind), [DisjointUpdateAutoMerged])
  let expected = branch_log(
    Update(old~, new=[real, Integer(3), Text(b"remote")]),
    pk~,
  )
  for policy in [ConflictPolicy::AbortOnConflict, PreferLocal] {
    assert_eq(merge_three_way(lhs, remote, policy~).batch, expected)
  }
}

///|
test "a preference that retains the original key does not emit a spurious replacement" {
  let before = cg_row(Delete([Integer(1), Null, Null]))
  let replacement = cg_batch([
    before,
    cg_row(Insert([Cell::real(1.0), Null, Null])),
  ])
  let edit = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Integer(1),
      Integer(7),
      Undefined,
    ]),
  )
  let expected = branch_log(
    Update(old=[Integer(1), Null, Undefined], new=[
      Undefined,
      Integer(7),
      Undefined,
    ]),
  )
  assert_eq(
    merge_three_way(replacement, edit, policy=PreferRemote).batch,
    expected,
  )
  assert_eq(
    merge_three_way(edit, replacement, policy=PreferLocal).batch,
    expected,
  )
  let no_change = branch_log(
    Update(old=[Integer(1), Undefined, Undefined], new=[
      Integer(1),
      Undefined,
      Undefined,
    ]),
  )
  assert_eq(
    merge_three_way(replacement, no_change, policy=PreferRemote).batch.tables,
    [],
  )
  let g = @sqlite_changeset.Changegroup::new()
  g.add_batch(replacement)
  g.add_batch(
    branch_log(
      Update(old=[Cell::real(1.0), Null, Undefined], new=[
        Integer(1),
        Integer(7),
        Undefined,
      ]),
    ),
  )
  assert_eq(g.output(), expected)
  assert_eq(g.stats().output_changes, 1)
}
