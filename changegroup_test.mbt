///|
fn cg_row(op : @sqlite_changeset.Op, indirect~ : Bool = false) -> Change {
  { indirect, op, }
}

///|
fn cg_table(
  changes : Array[Change],
  name~ : Bytes = b"t",
  pk~ : Bytes = b"\x01\x00\x00",
) -> Table {
  { raw_name: name, pk, changes, }
}

///|
fn cg_batch(
  changes : Array[Change],
  format~ : @sqlite_changeset.Format = Changeset,
) -> Batch {
  Batch::new(format, [cg_table(changes)])
}

///|
fn cg_reject(
  group : @sqlite_changeset.Changegroup,
  batch : Batch,
) -> @sqlite_changeset.SessionError raise {
  let before = group.output()
  let counts = group.stats()
  let result = Ok(group.add_batch(batch)) catch { e => Err(e) }
  guard result is Err(err) else { fail("expected failure") }
  assert_eq(group.output(), before)
  assert_eq(group.stats(), counts)
  err
}

///|
test "changeset composition and exact mask contraction" {
  let initial = cg_row(Insert([Integer(1), Text(b"A"), Null]), indirect=true)
  let edit = cg_row(
    Update(old=[Integer(1), Text(b"A"), Undefined], new=[
      Undefined,
      Text(b"B"),
      Undefined,
    ]),
    indirect=true,
  )
  let changed = cg_row(Insert([Integer(1), Text(b"B"), Null]), indirect=true)
  let restore = cg_row(
    Update(old=[Integer(1), Text(b"B"), Undefined], new=[
      Undefined,
      Text(b"A"),
      Undefined,
    ]),
  )
  let remove = cg_row(Delete([Integer(1), Text(b"B"), Null]))
  let deleted = cg_row(Delete([Integer(1), Text(b"A"), Null]))
  let expected = cg_row(
    Update(old=[Integer(1), Undefined, Null], new=[
      Undefined,
      Undefined,
      Blob(b"x"),
    ]),
  )
  let both = cg_row(
    Update(old=[Integer(1), Text(b"B"), Null], new=[
      Undefined,
      Text(b"A"),
      Blob(b"x"),
    ]),
  )
  for
    (first, second, result) in [
      (initial, edit, Some(changed)),
      (initial, deleted, None),
      (edit, both, Some(expected)),
      (edit, restore, None),
      (edit, remove, Some(deleted)),
      (deleted, initial, None),
      (deleted, changed, Some({ ..edit, indirect: false, })),
    ] {
    let group = @sqlite_changeset.Changegroup::new()
    group.add_batch(cg_batch([first]))
    group.add_batch(cg_batch([second]))
    match result {
      None => {
        assert_eq(group.output(), Batch::new(Changeset, []))
        assert_eq(group.stats().cancellations, 1)
        assert_eq(group.stats().output_changes, 0)
        assert_eq(group.stats().output_tables, 0)
      }
      Some(row) => {
        assert_eq(group.output(), cg_batch([row]))
        assert_eq(group.stats().cancellations, 0)
        assert_eq(group.stats().output_changes, 1)
        assert_eq(group.stats().output_tables, 1)
      }
    }
    assert_eq(group.encode(), group.output().encode())
  }
}

///|
test "patchset composition preserves keys and cannot recover missing before values" {
  let insert = cg_row(Insert([Integer(7), Text(b"A"), Null]), indirect=true)
  let edit = cg_row(
    PatchUpdate([Integer(7), Text(b"B"), Undefined]),
    indirect=true,
  )
  let erase = cg_row(PatchDelete([Integer(7)]))
  let next = cg_row(PatchUpdate([Integer(7), Undefined, Blob(b"x")]))
  for
    (first, second, expected) in [
      (
        insert,
        edit,
        Some(cg_row(Insert([Integer(7), Text(b"B"), Null]), indirect=true)),
      ),
      (insert, erase, None),
      (
        edit,
        next,
        Some(cg_row(PatchUpdate([Integer(7), Text(b"B"), Blob(b"x")]))),
      ),
      (edit, erase, Some(erase)),
      (erase, insert, Some(cg_row(PatchUpdate([Integer(7), Text(b"A"), Null])))),
    ] {
    let group = @sqlite_changeset.Changegroup::new()
    group.add_batch(cg_batch([first, second], format=Patchset))
    match expected {
      Some(row) => assert_eq(group.output(), cg_batch([row], format=Patchset))
      None => assert_eq(group.output(), Batch::new(Patchset, []))
    }
    assert_eq(group.encode(), group.output().encode())
  }
  let group = @sqlite_changeset.Changegroup::new()
  let keys : Array[Cell] = [Integer(7)]
  group.add_batch(
    Batch::new(Patchset, [
      cg_table([cg_row(PatchDelete(keys)), cg_row(Insert(keys))], pk=b"\x01"),
    ]),
  )
  // SQLite reports SQLITE_CORRUPT when applying a key-only patch UPDATE.
  assert_eq(group.output(), Batch::new(Patchset, []))
  assert_eq(group.stats().cancellations, 1)
}

///|
test "both formats reject duplicate insert, update-insert and both illegal successors of delete" {
  let insert = cg_row(Insert([Text(b"secret"), Integer(7), Null]))
  for
    (format, update, erase) in [
      (
        @sqlite_changeset.Changeset,
        cg_row(
          Update(old=[Undefined, Integer(7), Null], new=[
            Undefined,
            Undefined,
            Text(b"x"),
          ]),
        ),
        cg_row(Delete([Text(b"secret"), Integer(7), Null])),
      ),
      (
        @sqlite_changeset.Patchset,
        cg_row(PatchUpdate([Undefined, Integer(7), Text(b"x")])),
        cg_row(PatchDelete([Integer(7)])),
      ),
    ] {
    for
      (a, b) in [
        (insert, insert),
        (update, insert),
        (erase, update),
        (erase, erase),
      ] {
      let group = @sqlite_changeset.Changegroup::new()
      let bad = Batch::new(format, [
        cg_table([insert], name=b"not-committed"),
        cg_table([a, b], name=b"secret-table", pk=b"\x00\x01\x00"),
      ])
      let e = cg_reject(group, bad)
      assert_eq(e.code(), SequenceConflict)
      assert_eq(e.table_index(), Some(1))
      assert_eq(e.change_index(), Some(1))
      assert_eq(e.column_index(), Some(1))
      assert_eq(e.offset(), None)
      assert_false(Show::to_string(e).contains("secret"))
    }
  }
}

///|
test "a late conflict rolls back earlier edits, removals, new tables and counters" {
  let group = @sqlite_changeset.Changegroup::new()
  let a = cg_row(Insert([Integer(1), Text(b"A"), Null]))
  let b = cg_row(Insert([Integer(2), Text(b"B"), Null]))
  let c = cg_row(Insert([Integer(3), Text(b"C"), Null]))
  group.add_batch(cg_batch([a, b]))
  let erase = cg_row(Delete([Integer(1), Text(b"A"), Null]))
  let update = cg_row(
    Update(old=[Integer(2), Text(b"B"), Undefined], new=[
      Undefined,
      Text(b"D"),
      Undefined,
    ]),
  )
  let failed = Batch::new(Changeset, [
    cg_table([erase, update, c]),
    cg_table([a], name=b"new"),
    cg_table([c]),
  ])
  let e = cg_reject(group, failed)
  assert_eq(e.code(), SequenceConflict)
  assert_eq(e.table_index(), Some(2))
  group.add_batch(cg_batch([erase, c, a]))
  assert_eq(group.output(), cg_batch([b, c, a]))
  assert_eq(group.stats().input_changes, 5)
  assert_eq(group.stats().input_cells, 15)
  assert_eq(group.stats().input_tables, 2)
  assert_eq(group.stats().output_changes, 3)
  assert_eq(group.stats().cancellations, 1)
}

///|
test "ASCII folding retains first header and catches width and ordinal changes" {
  let group = @sqlite_changeset.Changegroup::new()
  let a = cg_row(Insert([Integer(1), Text(b"A"), Null]))
  let b = cg_row(Insert([Integer(2), Text(b"B"), Null]))
  group.add_batch(
    Batch::new(Changeset, [
      cg_table([], name=b"X\xff"),
      cg_table([b], name=b"x\xfe"),
      cg_table([a], name=b"x\xff"),
      cg_table([b], name=b"X\xff"),
    ]),
  )
  assert_eq(
    group.output(),
    Batch::new(Changeset, [
      cg_table([a, b], name=b"X\xff"),
      cg_table([b], name=b"x\xfe"),
    ]),
  )
  for
    (pk, column) in [
      (b"\x02\x00\x00", 0),
      (b"\x01\x00", 2),
      (b"\x01\x01\x00", 1),
    ] {
    let e = cg_reject(
      group,
      Batch::new(Changeset, [cg_table([], name=b"x\xff", pk~)]),
    )
    assert_eq(e.code(), SchemaMismatch)
    assert_eq(e.table_index(), Some(0))
    assert_eq(e.column_index(), Some(column))
  }
  assert_eq(cg_reject(group, Batch::new(Patchset, [])).code(), FormatMismatch)
  let mixed = cg_reject(group, cg_batch([a], format=Patchset))
  assert_eq((mixed.code(), mixed.table_index()), (FormatMismatch, Some(0)))
  assert_eq(
    cg_reject(group, cg_batch([cg_row(Insert([Null, Null, Null]))])).code(),
    InvalidKey,
  )
}

///|
test "composite keys preserve byte boundaries, storage class and compact column order" {
  let group = @sqlite_changeset.Changegroup::new()
  let a = cg_row(Insert([Text(b"ab"), Null, Text(b"c")]))
  let b = cg_row(Insert([Text(b"a"), Null, Text(b"bc")]))
  let c = cg_row(Insert([Blob(b"ab"), Null, Text(b"c")]))
  let d = cg_row(PatchDelete([Text(b"ab"), Text(b"c")]))
  let pk = b"\x02\x00\x01"
  group.add_batch(Batch::new(Patchset, [cg_table([a, b, c, d], pk~)]))
  assert_eq(group.output(), Batch::new(Patchset, [cg_table([b, c], pk~)]))
  assert_eq(group.stats().input_cells, 11)
}

///|
test "numeric equality is only for key lookup, value contraction uses storage and bits" {
  let group = @sqlite_changeset.Changegroup::new()
  let a = cg_row(Insert([Integer(9007199254740993), Null, Null]))
  let b = cg_row(Insert([Integer(9007199254740992), Null, Null]))
  let c = cg_row(Delete([Cell::real(9007199254740992.0), Null, Null]))
  group.add_batch(cg_batch([a, b, c]))
  assert_eq(group.output(), cg_batch([a]))
  let remove = cg_row(Delete([Integer(0), Integer(7), Cell::real(-0.0)]))
  let insert = cg_row(
    Insert([Cell::real(-0.0), Cell::real(7.0), Cell::real(0.0)]),
  )
  group.add_batch(cg_batch([remove, insert]))
  // SQLite updates never change the storage class of a key. Preserve an
  // adjacent physical replacement even though both values index one row.
  assert_eq(group.output(), cg_batch([a, remove, insert]))
  assert_eq(group.stats().output_changes, 3)
  let back = group.output().invert()
  assert_eq(back.invert(), group.output())
  assert_eq(
    back.tables[0].changes[1].op,
    Delete([Cell::real(-0.0), Cell::real(7.0), Cell::real(0.0)]),
  )
  assert_eq(
    back.tables[0].changes[2].op,
    Insert([Integer(0), Integer(7), Cell::real(-0.0)]),
  )
}

///|
test "updates follow a moved key and reserve both ends until restored or deleted" {
  let group = @sqlite_changeset.Changegroup::new()
  let rename = cg_row(
    Update(old=[Text(b"A"), Undefined, Undefined], new=[
      Text(b"a"),
      Undefined,
      Undefined,
    ]),
    indirect=true,
  )
  let edit = cg_row(
    Update(old=[Text(b"a"), Text(b"v"), Undefined], new=[
      Undefined,
      Null,
      Undefined,
    ]),
  )
  let merged = cg_row(
    Update(old=[Text(b"A"), Text(b"v"), Undefined], new=[
      Text(b"a"),
      Null,
      Undefined,
    ]),
  )
  group.add_batch(cg_batch([rename, edit]))
  assert_eq(group.output(), cg_batch([merged]))
  for key in [b"A", b"a"] {
    let bad = cg_row(Insert([Text(key[:]), Null, Null]))
    assert_eq(cg_reject(group, cg_batch([bad])).code(), SequenceConflict)
  }
  let clear = cg_row(Delete([Text(b"a"), Null, Blob(b"")]))
  let expected = cg_row(Delete([Text(b"A"), Text(b"v"), Blob(b"")]))
  group.add_batch(cg_batch([clear]))
  assert_eq(group.output(), cg_batch([expected]))
  let again = cg_row(Insert([Text(b"a"), Null, Null]))
  group.add_batch(cg_batch([again]))
  assert_eq(group.output(), cg_batch([expected, again]))
  let other = @sqlite_changeset.Changegroup::new()
  other.add_batch(cg_batch([again]))
  assert_eq(cg_reject(other, cg_batch([rename])).code(), SequenceConflict)
}

///|
test "chained composite moves release intermediate aliases, including after cancellation" {
  let pk = b"\x02\x00\x01"
  let group = @sqlite_changeset.Changegroup::new()
  fn rename_key(x : Int64, y : Int64) -> Change {
    cg_row(
      Update(old=[Text(b"p"), Undefined, Integer(x)], new=[
        Undefined,
        Undefined,
        Integer(y),
      ]),
    )
  }
  let taken = cg_row(Insert([Text(b"p"), Null, Integer(2)]))
  group.add_batch(
    Batch::new(Changeset, [
      cg_table([rename_key(1, 2), rename_key(2, 3), taken], pk~),
    ]),
  )
  assert_eq(group.output().tables[0].changes, [rename_key(1, 3), taken])
  let conflict = cg_reject(
    group,
    Batch::new(Changeset, [cg_table([rename_key(3, 2)], pk~)]),
  )
  assert_eq(conflict.code(), SequenceConflict)
  assert_eq(conflict.column_index(), Some(2))
  group.add_batch(
    Batch::new(Changeset, [
      cg_table([rename_key(3, 1), rename_key(2, 1), rename_key(3, 2)], pk~),
    ]),
  )
  assert_eq(group.output().tables[0].changes, [
    cg_row(Insert([Text(b"p"), Null, Integer(1)])),
    rename_key(3, 2),
  ])
}

///|
test "group snapshots and input rows are independent" {
  let group = @sqlite_changeset.Changegroup::new()
  let large = b"unused-prefix-payload"
  let cells : Array[Cell] = [Integer(1), Text(large[14:]), Null]
  let batch = cg_batch([cg_row(Insert(cells))])
  group.add_batch(batch)
  let first = group.output()
  let saved = group.encode()
  cells[0] = Integer(2)
  batch.tables.clear()
  guard first.tables[0].changes[0].op is Insert(row) else { fail("lost row") }
  guard row[1] is Text(payload) else { fail("lost payload") }
  assert_eq(payload.data(), b"payload")
  row[0] = Integer(3)
  first.tables.clear()
  assert_eq(group.encode(), saved)
  assert_eq(
    group.output(),
    cg_batch([cg_row(Insert([Integer(1), Text(b"payload"), Null]))]),
  )
  assert_true(Show::to_string(group.stats()).contains("input_cells"))
  assert_true(Show::to_string(group).contains("Changegroup"))
}

///|
test "cumulative budgets count inputs even when all rows cancel" {
  let cells : Array[Cell] = [Integer(1), Null, Null]
  let a = cg_batch([cg_row(Insert(cells))])
  let b = cg_batch([cg_row(Delete(cells))])
  let total = a.encode().length() + b.encode().length()
  let exact = @sqlite_changeset.Changegroup::new(
    limits=Limits::new(
      max_tables=2,
      max_columns=3,
      max_cells=6,
      max_bytes=total,
    ),
  )
  exact.add_batch(a)
  exact.add_batch(b)
  assert_eq(exact.stats().input_bytes, total)
  assert_eq(exact.stats().input_cells, 6)
  assert_eq(exact.stats().output_tables, 0)
  assert_eq(exact.encode(), b"")
  assert_eq(cg_reject(exact, a).code(), LimitExceeded(Tables, 2, 3))
  for
    (limit, expected, at) in [
      (
        Limits::new(max_bytes=total - 1),
        @sqlite_changeset.LimitExceeded(TotalBytes, total - 1, total),
        b.encode().length() - 1,
      ),
      (Limits::new(max_cells=5), LimitExceeded(Cells, 5, 6), 7),
      (Limits::new(max_tables=1), LimitExceeded(Tables, 1, 2), 0),
    ] {
    let group = @sqlite_changeset.Changegroup::new(limits=limit)
    group.add_batch(a)
    let before = group.stats()
    let model = cg_reject(group, b)
    assert_eq(model.code(), expected)
    assert_eq(model.table_index(), Some(0))
    let wire = Ok(group.add_bytes(b.encode())) catch { e => Err(e) }
    guard wire is Err(e) else { fail("accepted an over-budget packet") }
    assert_eq(e.code(), expected)
    assert_eq(e.offset(), Some(at))
    assert_eq(group.stats(), before)
    assert_eq(group.output(), a)
  }
  let narrow = @sqlite_changeset.Changegroup::new(
    limits=Limits::new(max_columns=2),
  )
  assert_eq(cg_reject(narrow, a).code(), LimitExceeded(Columns, 2, 3))
  let invalid = @sqlite_changeset.Changegroup::new(
    limits=Limits::new(max_bytes=-1),
  )
  assert_eq(cg_reject(invalid, a).code(), InvalidLimits(TotalBytes))
}

///|
test "delete plus insert can fill the input slot budget exactly" {
  let old = cg_row(Delete([Integer(1), Text(b"A"), Null]))
  let fresh = cg_row(Insert([Integer(1), Text(b"B"), Blob(b"value")]))
  let t = cg_batch([old, fresh])
  let p = cg_batch([cg_row(PatchDelete([Integer(1)])), fresh], format=Patchset)
  for (input, slots) in [(t, 6), (p, 4)] {
    let size = input.encode().length()
    let g = @sqlite_changeset.Changegroup::new(
      limits=Limits::new(max_cells=slots, max_bytes=size),
    )
    g.add_batch(input)
    assert_eq(g.stats().input_cells, slots)
    assert_true(g.encode().length() <= size)
    assert_eq(g.stats().output_changes, 1)
  }
}

///|
test "many independent keys remain in input order after rehashing and sparse removal" {
  let group = @sqlite_changeset.Changegroup::new()
  let rows = Array::makei(1024, i => {
    cg_row(Insert([Integer((1024 - i).to_int64()), Null, Null]))
  })
  group.add_batch(cg_batch(rows))
  let deletes = Array::makei(512, i => {
    cg_row(Delete([Integer((2 * i + 1).to_int64()), Null, Null]))
  })
  group.add_batch(cg_batch(deletes))
  let actual = group.output().tables[0].changes
  assert_eq(actual.length(), 512)
  for i, change in actual {
    assert_eq(change, rows[2 * i])
  }
  assert_eq(group.stats().input_changes, 1536)
  assert_eq(group.stats().output_changes, 512)
  assert_eq(group.stats().cancellations, 512)
}

///|
test "wire input uses actual byte length and forwards strictness and format" {
  // A compatible overlong width for a one-column table.
  let overlong = b"T\x80\x01\x01t\x00\x12\x00\x03\x01x"
  let canonical = b"T\x01\x01t\x00\x12\x00\x03\x01x"
  let group = @sqlite_changeset.Changegroup::new(
    limits=Limits::new(max_bytes=overlong.length()),
  )
  let strict = Ok(group.add_bytes(overlong, mode=Strict)) catch { e => Err(e) }
  guard strict is Err(e) else { fail("strict width accepted") }
  assert_eq(e.code(), NonCanonicalVarint)
  assert_eq(e.offset(), Some(1))
  assert_eq(group.stats().input_bytes, 0)
  group.add_bytes(overlong)
  assert_eq(group.stats().input_bytes, overlong.length())
  assert_eq(group.encode(), canonical)
  let no_budget = Ok(group.add_bytes(canonical)) catch { e => Err(e) }
  guard no_budget is Err(err) else { fail("wire bytes not charged") }
  assert_eq(
    err.code(),
    LimitExceeded(TotalBytes, overlong.length(), overlong.length() + 1),
  )
  assert_eq(err.offset(), Some(0))
  assert_eq(group.stats().input_changes, 1)
  let patch = @sqlite_changeset.Changegroup::new()
  patch.add_bytes(b"", format=Patchset)
  assert_eq(patch.output().format, Patchset)
  let mismatch = Ok(patch.add_bytes(canonical)) catch { e => Err(e) }
  guard mismatch is Err(problem) else { fail("mixed formats accepted") }
  assert_eq(problem.code(), FormatMismatch)
  assert_eq(problem.table_index(), Some(0))
  assert_eq(problem.offset(), Some(0))
  assert_eq(patch.stats().input_bytes, 0)
}

///|
test "locked patchsets accept empty transactions and reject the first mismatched byte" {
  let packet = b"P\x02\x01\x00t\x00\x12\x00\x03\x01a\x05"
  let group = @sqlite_changeset.Changegroup::new()
  group.add_bytes(packet)
  let counts = group.stats()
  group.add_bytes(b"")
  group.add_bytes(b"", format=Patchset, mode=Strict)
  let explicit = Ok(group.add_bytes(b"?", format=Changeset)) catch {
    e => Err(e)
  }
  guard explicit is Err(e) else {
    fail("ignored a conflicting format assertion")
  }
  assert_eq((e.code(), e.offset()), (FormatMismatch, None))
  let implicit = Ok(group.add_bytes(Bytes::make(65536, 0x54))) catch {
    e => Err(e)
  }
  guard implicit is Err(bad) else { fail("accepted a changeset marker") }
  assert_eq((bad.code(), bad.offset()), (FormatMismatch, Some(0)))
  assert_eq(group.stats(), counts)
  assert_eq(group.encode(), packet)
}

///|
test "a moved composite key points to the first logically changed component" {
  let pk = b"\x02\x00\x01"
  let rename = cg_row(
    Update(old=[Integer(1), Undefined, Integer(2)], new=[
      Cell::real(1.0),
      Undefined,
      Integer(3),
    ]),
  )
  let taken = cg_row(Insert([Integer(1), Null, Integer(3)]))
  let group = @sqlite_changeset.Changegroup::new()
  let error = cg_reject(
    group,
    Batch::new(Changeset, [cg_table([taken, rename], pk~)]),
  )
  assert_eq((error.code(), error.column_index()), (SequenceConflict, Some(2)))
}

///|
test "corrupt or conflicting wire additions leave the prior group intact" {
  let initial = b"P\x02\x01\x00t\x00\x12\x00\x03\x01a\x05"
  let group = @sqlite_changeset.Changegroup::new()
  group.add_bytes(initial, format=Patchset, mode=Strict)
  let counts = group.stats()
  for
    (bad, code) in [
      (
        b"P\x02\x01\x00t\x00\x09\x00\x03\x01a\x12",
        @sqlite_changeset.UnexpectedEof,
      ),
      (
        b"P\x02\x01\x00t\x00\x09\x00\x03\x01a\x09\x00\x03\x01a\x09\x00\x03\x01a",
        @sqlite_changeset.SequenceConflict,
      ),
    ] {
    let result = Ok(group.add_bytes(bad)) catch { e => Err(e) }
    guard result is Err(err) else { fail("bad wire input accepted") }
    assert_eq(err.code(), code)
    assert_eq(group.stats(), counts)
    assert_eq(group.encode(), initial)
  }
}

///|
test "a wide value survives unrelated edits until a later change restores it" {
  let group = @sqlite_changeset.Changegroup::new()
  let before = Bytes::make(4096, 0x61)
  let after = Bytes::makei(4096, i => if i == 4095 { 0x62 } else { 0x61 })
  let initial = cg_row(
    Update(old=[Integer(1), Blob(before[:]), Undefined], new=[
      Undefined,
      Blob(after[:]),
      Undefined,
    ]),
  )
  group.add_batch(cg_batch([initial]))
  let edits = Array::makei(8, i => {
    cg_row(
      Update(old=[Integer(1), Undefined, Integer(i.to_int64())], new=[
        Undefined,
        Undefined,
        Integer(((i + 1) % 8).to_int64()),
      ]),
    )
  })
  group.add_batch(cg_batch(edits))
  assert_eq(group.output(), cg_batch([initial]))
  group.add_batch(
    cg_batch([
      cg_row(
        Update(old=[Integer(1), Blob(after[:]), Undefined], new=[
          Undefined,
          Blob(before[:]),
          Undefined,
        ]),
      ),
    ]),
  )
  assert_eq(group.output(), Batch::new(Changeset, []))
  assert_eq(group.stats().cancellations, 1)
}
