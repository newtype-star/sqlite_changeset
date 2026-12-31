///|
/// The base-5 digits of the row number enumerate every ordered triple of
/// states. Each identity has its own slot, so generation needs no diff,
/// lookup, collation, random source or previous snapshot.
fn cube_images(stride : Int32, custom : Collation?) -> Array[TableImage] raise {
  let values : Array[Cell] = [
    Null,
    Text(b""),
    Blob(b""),
    Text(b"\xff\x00"),
    Blob(b"\xff\x00"),
    Integer(0),
    Cell::real(-0.0),
    Cell::real(0.0),
    Integer(9007199254740993),
    RealBits(1),
    Integer(-9223372036854775808L),
    Integer(9223372036854775807L),
    RealBits(0x7ff0000000000000),
    RealBits(0xfff0000000000000),
  ]
  let composite = []
  let all_keys = []
  let rowids = []
  for i in 0..<125 {
    let state = i / stride % 5
    guard state != 0 else { continue }
    let hi = i / 5
    let lo = i % 5
    let changed = state >= 3
    let x = values[(i + (if state == 2 { 1 } else { 0 })) % values.length()]
    let y = values[(i + (if state == 4 { 3 } else { 2 })) % values.length()]
    let k : Cell = if !changed {
      Integer(hi.to_int64())
    } else if hi == 0 {
      Cell::real(-0.0)
    } else {
      Cell::real(hi.to_double())
    }
    let tag : Cell = Integer(lo.to_int64())
    // Primary order is [2, 0], compact P DELETE order is [0, 2].
    composite.push([tag, x, k, y])
    all_keys.push([k, tag])
    rowids.push([x, Integer(i.to_int64()), y])
  }
  // The keys are already in storage order, including adjacent integers
  // that would collide after a conversion to binary64.
  let keys : Array[Cell] = [
    RealBits(0xfff0000000000000),
    if stride == 5 {
      Cell::real(-9223372036854775808.0)
    } else {
      Integer(-9223372036854775808L)
    },
    Integer(-9007199254740993),
    Cell::real(-9007199254740992.0),
    RealBits(0x8000000000000001),
    match stride {
      1 => Cell::real(-0.0)
      5 => Cell::real(0.0)
      _ => Integer(0)
    },
    RealBits(1),
    Cell::real(9007199254740992.0),
    Integer(9007199254740993),
    Integer(9223372036854775807L),
    Cell::real(9223372036854775808.0),
    RealBits(0x7ff0000000000000),
    Text(b""),
    Text(b"\x00"),
    Text(b"\xff"),
    Blob(b""),
    Blob(b"\x00"),
  ]
  let images = [
    TableImage::new(
      Table::from_raw(b"", pk=b"\x03\x00\x01\x00"),
      rows=composite,
    ),
    TableImage::new(Table::from_raw(b"alpha", pk=b"\x01\x01"), rows=all_keys),
    TableImage::new(Table::from_raw(b"Empty", pk=b"\x01")),
    TableImage::new(
      Table::from_raw(b"IDs", pk=b"\x00\x01\x00"),
      rows=rowids,
      integer_pk=true,
    ),
    TableImage::new(
      Table::from_raw(b"\xff", pk=b"\x01\x00"),
      rows=keys.mapi((i, key) => [key, values[(i + stride) % values.length()]]),
    ),
  ]
  if custom is Some(rule) {
    // Three independent spelling changes on one logical key. The last
    // column also changes storage while comparing equal under NOCASE.
    let rows : Array[Array[Cell]] = []
    for i in 0..<125 {
      let state = i / stride % 5
      guard state != 0 else { continue }
      let spelling = Bytes::make(
        i % 5 + 1,
        if state == 4 {
          0xff
        } else {
          b'-'
        },
      )
      rows.push([
        if state == 2 {
          Text(b"A\x00x")
        } else {
          Text(b"a\x00y")
        },
        Integer((i / 5).to_int64()),
        if state == 3 {
          Text(b"z  ")
        } else {
          Text(b"z")
        },
        Text(spelling[:]),
        if state == 1 {
          Text(b"B")
        } else {
          Text(b"b")
        },
      ])
    }
    images.insert(
      4,
      TableImage::new(
        Table::from_raw(b"Names", pk=b"\x02\x01\x03\x04\x00"),
        rows~,
        collations=[
          (0, Collation::nocase()),
          (2, Collation::rtrim()),
          (3, rule),
          (4, Collation::nocase()),
        ],
        not_null=[4],
      ),
    )
  }
  images
}

///|
/// Test canonical ordering independently of Snapshot equality.
fn cube_snapshot(images : Array[TableImage], reverse~ : Bool) -> Snapshot raise {
  let input = if reverse {
    images
    .rev()
    .map(image => {
      TableImage::new(
        image.header,
        rows=image.rows.rev(),
        integer_pk=image.integer_pk,
        collations=image.collations.rev(),
        not_null=image.not_null,
      )
    })
  } else {
    images
  }
  let snapshot = Snapshot::new(input)
  let actual = snapshot.tables()
  assert_eq(actual.length(), images.length())
  for i, image in images {
    assert_eq(actual[i].header, image.header)
    assert_eq(actual[i].rows, image.rows)
  }
  snapshot
}

///|
fn cube_replay(base : Snapshot, log : Batch, expected : Snapshot) -> Unit raise {
  let wire = log.encode()
  let decoded = decode(wire, format=log.format)
  assert_eq(decoded, log)
  let result = @sqlite_changeset.apply(base, decoded)
  assert_eq(result, base.apply(log))
  let counts = log.summarize()
  assert_eq(
    (result.inserts, result.updates, result.deletes),
    (counts.inserts, counts.updates, counts.deletes),
  )
  assert_eq(
    (result.filtered, result.replaced, result.omitted, result.conflicts),
    (0, 0, 0, 0),
  )
  assert_eq(result.snapshot.tables(), expected.tables())
  assert_eq(result.snapshot, expected)
}

///|
test "125 transitions per table preserve exact storage through diffs, inverses and groups" {
  let length_order = Collation::custom((a, b) => a.length().compare(b.length()))
  for custom in [None, Some(length_order)] {
    let inputs = [1, 5, 25].map(stride => cube_images(stride, custom))
    let images = inputs.map(x => cube_snapshot(x, reverse=false))
    let reversed = inputs.map(x => cube_snapshot(x, reverse=true))
    assert_eq(images, reversed)
    let (b, a, c) = (images[0], images[1], images[2])
    let t = @sqlite_changeset.diff_tables(b, a)
    let inv = b.invert(t)
    assert_eq(inv, a.diff(b))
    assert_eq(a.invert(inv), t)
    cube_replay(a, inv, b)
    if custom is None {
      assert_eq(t.invert(), inv)
      cube_replay(a, t.invert(), b)
    }
    // Every ordered pair occurs five times. Twenty inserts and deletes
    // are due to absence alone. Each transition between stored key
    // classes adds a replacement pair: 2*2*2*5, or 4*3*5 for Names.
    let shapes = [
      (b"", 60, 60, 20),
      (b"alpha", 60, 60, 0),
      (b"IDs", 20, 20, 50),
      (b"\xff", 2, 2, 15),
    ]
    if custom is Some(_) {
      shapes.insert(3, (b"Names", 80, 80, 0))
    }
    for format in [Format::Changeset, Patchset] {
      let first = b.diff(a, format~)
      let last = a.diff(c, format~)
      let direct = b.diff(c, format~)
      let empty = Batch::new(format, [])
      assert_eq(b.diff(b, format~), empty)
      assert_eq(b.reconcile(empty, empty).from_base, Some(empty))
      let summary = first.summarize()
      assert_eq(summary.indirect, 0)
      assert_eq(
        summary.tables.map(s => (s.raw_name, s.inserts, s.deletes, s.updates)),
        shapes,
      )
      assert_eq(first.encode(), reversed[0].diff(reversed[1], format~).encode())
      assert_eq(last.encode(), reversed[1].diff(reversed[2], format~).encode())
      if format == Patchset {
        assert_eq(first, t.to_patchset())
        assert_eq(last, a.diff(c).to_patchset())
        assert_eq(direct, b.diff(c).to_patchset())
      }
      cube_replay(b, first, a)
      cube_replay(a, last, c)
      cube_replay(b, direct, c)
      let chain = first.concat(last)
      cube_replay(b, chain, c)
      if format == Changeset {
        assert_eq(b.invert(chain), c.diff(b))
      }
      let groups = [@sqlite_changeset.Changegroup::with_schema(b)]
      if custom is None {
        groups.push(@sqlite_changeset.Changegroup::new())
      }
      for group in groups {
        group.add_batch(first)
        group.add_bytes(last.encode())
        let net = group.output()
        assert_eq(net.format, format)
        assert_eq(group.encode(), net.encode())
        assert_eq(group.stats().output_changes, net.summarize().changes)
        cube_replay(b, net, c)
      }
    }
  }
}

///|
/// This oracle works with stored values and optional rows only. An insert
/// or deletion competes for a whole row. Two edits compete per column.
fn[T : Eq] cube_choose(
  b : T,
  l : T,
  r : T,
  decision : @sqlite_changeset.Decision,
) -> T {
  if l == r || b == r {
    l
  } else if b == l {
    r
  } else {
    match decision {
      Local => l
      Remote => r
      KeepBase | Pending => b
    }
  }
}

///|
test "all BINARY branch triples agree with independent rows and legacy T policies" {
  let h = Table::new("choice", column_count=3, pk_order=[0])
  fn state(i : Int32, stride : Int32) -> Array[Cell]? {
    let k = Cell::int(i.to_int64())
    match i / stride % 5 {
      0 => None
      1 => Some([k, Null, Null])
      2 => Some([k, Text(b"\xff"), Null])
      3 => Some([k, Null, Blob(b"")])
      _ => Some([k, Cell::real(-0.0), Text(b"")])
    }
  }
  fn build(row : (Int32) -> Array[Cell]?) -> Snapshot raise {
    let rows = Array::makei(125, row).filter_map(x => x)
    Snapshot::new([TableImage::new(h, rows~)])
  }
  let b = build(i => state(i, 1))
  let l = build(i => state(i, 5))
  let r = build(i => state(i, 25))
  let lhs = b.diff(l)
  let rhs = b.diff(r)
  let reference = analyze_conflicts(lhs, rhs)
  assert_false(reference.conflicts.is_empty())
  let actions : Array[@sqlite_changeset.Decision] = [
    Local,
    Remote,
    KeepBase,
    Pending,
  ]
  for decision in actions {
    let expected = build(i => {
      match (state(i, 1), state(i, 5), state(i, 25)) {
        (Some(b), Some(l), Some(r)) =>
          Some(b.mapi((col, x) => cube_choose(x, l[col], r[col], decision)))
        (b, l, r) => cube_choose(b, l, r, decision)
      }
    })
    if decision == Local || decision == Remote {
      let policy : ConflictPolicy = if decision == Local {
        PreferLocal
      } else {
        PreferRemote
      }
      let legacy = merge_three_way(lhs, rhs, policy~)
      assert_eq(legacy.report, reference)
      cube_replay(b, legacy.batch, expected)
    }
    for format in [Format::Changeset, Patchset] {
      let result = b.reconcile(b.diff(l, format~), b.diff(r, format~), decide=(
        _,
        _,
      ) => decision)
      assert_eq(result.local_state, l)
      assert_eq(result.remote_state, r)
      assert_eq((result.local_diff, result.remote_diff), (lhs, rhs))
      assert_eq(result.report, reference)
      assert_eq(result.preview.tables(), expected.tables())
      if decision == Pending {
        assert_eq(result.pending, reference.conflicts.length())
        assert_eq(result.from_base, None)
      } else {
        assert_eq(result.pending, 0)
        assert_eq(result.from_base, Some(b.diff(expected, format~)))
        cube_replay(b, result.from_base.unwrap(), expected)
      }
    }
  }
  // Each branch touches a different column in every surviving row.
  let left = build(i => state(i, 1).map(row => [row[0], Integer(1), row[2]]))
  let right = build(i => state(i, 1).map(row => [row[0], row[1], Integer(2)]))
  let both = build(i => state(i, 1).map(row => [row[0], Integer(1), Integer(2)]))
  let automatic = b.reconcile(b.diff(left), b.diff(right))
  let legacy = merge_three_way(
    b.diff(left),
    b.diff(right),
    policy=AbortOnConflict,
  )
  assert_eq(automatic.report, legacy.report)
  assert_eq(automatic.report.resolved.length(), 100)
  assert_eq(automatic.from_base, Some(b.diff(both)))
  cube_replay(b, legacy.batch, both)
}

///|
test "all 256 mixed decisions preserve whole keys, net coordinates and branch symmetry" {
  fn build(
    early : Bool,
    rows : Array[Array[Cell]],
    tail : Array[Cell],
  ) -> Snapshot raise {
    Snapshot::new([
      TableImage::new(
        Table::from_raw(b"a", pk=b"\x01"),
        rows=if early { [[Blob(b"")]] } else { [] },
      ),
      TableImage::new(
        Table::from_raw(b"X", pk=b"\x03\x00\x01\x00\x00\x00"),
        collations=[(0, Collation::nocase())],
        rows~,
      ),
      TableImage::new(
        Table::from_raw(b"\xff", pk=b"\x01"),
        collations=[(0, Collation::rtrim())],
        rows=tail.map(k => [k]),
      ),
    ])
  }
  let x = Cell::Text(b"A\x00x")
  let y = Cell::Text(b"a\x00y")
  let extra : Array[Cell] = [x, Null, Integer(0), Null, Null, Null]
  let b1 : Array[Cell] = [x, Null, Integer(1), Null, Null, Null]
  let l1 : Array[Cell] = [
    y,
    Text(b"\xff"),
    Integer(1),
    Integer(7),
    Null,
    Blob(b""),
  ]
  let r1 : Array[Cell] = [
    x,
    Text(b""),
    Cell::real(1.0),
    Integer(7),
    Cell::real(-0.0),
    Null,
  ]
  let b2 : Array[Cell] = [x, Null, Integer(2), Null, Null, Null]
  let both : Array[Cell] = [y, Null, Cell::real(2.0), Null, Null, Null]
  let b3 : Array[Cell] = [x, Null, Integer(3), Null, Null, Null]
  let r3 : Array[Cell] = [x, Text(b"save"), Integer(3), Null, Null, Null]
  let b = build(false, [b1, b2, b3], [Text(b"d")])
  let l = build(false, [extra, l1, both], [Text(b"s"), Text(b"z")])
  let r = build(true, [r1, both, r3], [Text(b"s"), Text(b"z ")])
  fn coord(
    conflict : @sqlite_changeset.Conflict,
  ) -> (ConflictKind, Int32?, Int32, Int32?, Int32, Int32?) {
    (
      conflict.kind,
      conflict.column_index,
      conflict.local_table_index,
      conflict.local_change_index,
      conflict.remote_table_index,
      conflict.remote_change_index,
    )
  }
  fn mirror(
    conflict : @sqlite_changeset.Conflict,
  ) -> (ConflictKind, Int32?, Int32, Int32?, Int32, Int32?) {
    let (kind, column, lt, li, rt, ri) = coord(conflict)
    let reversed : ConflictKind = match kind {
      UpdateDelete => DeleteUpdate
      DeleteUpdate => UpdateDelete
      _ => kind
    }
    (reversed, column, rt, ri, lt, li)
  }
  let choices : Array[@sqlite_changeset.Decision] = [
    Local,
    Remote,
    KeepBase,
    Pending,
  ]
  for format in [Format::Changeset, Patchset] {
    // Opposite intermediate states deliberately scramble the input
    // coordinates. Coordinates in the report refer to the two net T logs.
    let left = b.diff(r, format~).concat(r.diff(l, format~))
    let right = b.diff(l, format~).concat(l.diff(r, format~))
    let pending = b.reconcile(left, right)
    assert_eq(pending.local_diff, b.diff(l))
    assert_eq(pending.remote_diff, b.diff(r))
    assert_eq(pending.report.conflicts.map(coord), [
      (UpdateUpdateColumn, Some(0), 0, Some(1), 1, Some(0)),
      (UpdateUpdateColumn, Some(1), 0, Some(1), 1, Some(0)),
      (DeleteUpdate, None, 0, Some(5), 1, Some(4)),
      (InsertInsert, None, 1, Some(2), 2, Some(2)),
    ])
    assert_eq(pending.report.resolved.map(coord), [
      (ConvergentUpdateColumn, Some(3), 0, Some(1), 1, Some(0)),
      (ConvergentUpdateColumn, Some(0), 0, Some(3), 1, Some(2)),
      (ConvergentDelete, None, 1, Some(0), 2, Some(0)),
      (IdenticalInsert, None, 1, Some(1), 2, Some(1)),
    ])
    for code in 0..<256 {
      let plan = [1, 4, 16, 64].map(stride => choices[code / stride % 4])
      // The first decision takes both stored key components together,
      // even when left and right changed different components.
      let key = cube_choose(b1, l1, r1, plan[0])
      let value = cube_choose(b1[1], l1[1], r1[1], plan[1])
      let rows = [
        extra,
        [key[0], value, key[2], Integer(7), r1[4], l1[5]],
        both,
      ]
      match plan[2] {
        Local => ()
        Remote => rows.push(r3)
        KeepBase | Pending => rows.push(b3)
      }
      let tail : Array[Cell] = [Text(b"s")]
      match plan[3] {
        Local => tail.push(Text(b"z"))
        Remote => tail.push(Text(b"z "))
        KeepBase | Pending => ()
      }
      let expected = build(true, rows, tail)
      let names = []
      let trace = []
      let result = b.reconcile(left, right, decide=(name, conflict) => {
        names.push(name)
        trace.push(conflict)
        plan[trace.length() - 1]
      })
      assert_eq(names, [b"X", b"X", b"X", b"\xff"])
      assert_eq(trace, pending.report.conflicts)
      assert_eq(result.report, pending.report)
      assert_eq(
        result.preview.tables(),
        expected.tables(),
        msg="decision vector \{code}",
      )
      assert_eq(result.pending, plan.count(Pending))
      if result.pending == 0 {
        assert_eq(result.from_base, Some(b.diff(expected, format~)))
        cube_replay(b, result.from_base.unwrap(), expected)
      } else {
        assert_eq(result.from_base, None)
      }
      let mut next = 0
      let swapped = b.reconcile(right, left, decide=(_, _) => {
        next += 1
        match plan[next - 1] {
          Local => Remote
          Remote => Local
          action => action
        }
      })
      assert_eq(next, 4)
      assert_eq(swapped.pending, result.pending)
      assert_eq(swapped.preview, result.preview)
      assert_eq(swapped.from_base, result.from_base)
      assert_eq(swapped.local_diff, result.remote_diff)
      assert_eq(swapped.remote_diff, result.local_diff)
      assert_eq(
        swapped.report.conflicts.map(mirror),
        result.report.conflicts.map(coord),
      )
      assert_eq(
        swapped.report.resolved.map(mirror),
        result.report.resolved.map(coord),
      )
    }
    assert_eq(b.reconcile(left, right), pending)
  }
}

///|
/// Four storage tuples share one logical key per slot. In particular,
/// both sides may change the first component in the same way and differ
/// only in the last. A dispute then belongs to column 2, not column 0.
test "64 full-key triples use the first physical disagreement and never splice keys" {
  let h = Table::from_raw(b"tuples", pk=b"\x03\x01\x02")
  fn build(pick : (Int32, Int32, Int32) -> Int32) -> Snapshot raise {
    let rows : Array[Array[Cell]] = Array::makei(64, i => {
      let key = pick(i % 4, i / 4 % 4, i / 16)
      [
        if key % 2 == 0 {
          Text(b"A")
        } else {
          Text(b"a")
        },
        Integer(i.to_int64()),
        if key < 2 {
          Integer(0)
        } else {
          Cell::real(-0.0)
        },
      ]
    })
    Snapshot::new([
      TableImage::new(h, rows~, collations=[(0, Collation::nocase())]),
    ])
  }
  let b = build((x, _, _) => x)
  let l = build((_, y, _) => y)
  let r = build((_, _, z) => z)
  let conflicts : Array[(ConflictKind, Int32?)] = []
  let resolved : Array[(ConflictKind, Int32?)] = []
  for i in 0..<64 {
    let (x, y, z) = (i % 4, i / 4 % 4, i / 16)
    guard y != x && z != x else { continue }
    if y == z {
      resolved.push(
        (ConvergentUpdateColumn, Some(if y % 2 == x % 2 { 2 } else { 0 })),
      )
    } else {
      conflicts.push(
        (UpdateUpdateColumn, Some(if y % 2 == z % 2 { 2 } else { 0 })),
      )
    }
  }
  let actions : Array[@sqlite_changeset.Decision] = [
    Local,
    Remote,
    KeepBase,
    Pending,
  ]
  for format in [Format::Changeset, Patchset] {
    let lhs = b.diff(l, format~)
    let rhs = b.diff(r, format~)
    for decision in actions {
      let expected = build((x, y, z) => cube_choose(x, y, z, decision))
      let merged = b.reconcile(lhs, rhs, decide=(_, _) => decision)
      assert_eq(
        merged.report.conflicts.map(c => (c.kind, c.column_index)),
        conflicts,
      )
      assert_eq(
        merged.report.resolved.map(c => (c.kind, c.column_index)),
        resolved,
      )
      assert_eq(merged.preview.tables(), expected.tables())
      if decision == Pending {
        assert_eq(merged.pending, 24)
        assert_eq(merged.from_base, None)
      } else {
        cube_replay(b, merged.from_base.unwrap(), expected)
      }
    }
  }
}

///|
test "seed 39 sparse edits match fresh rows, persistent snapshots and both wire formats" {
  let h = Table::from_raw(b"sparse", pk=b"\x03\x00\x01")
  let slots : Array[Array[Cell]?] = Array::makei(127, i => {
    if i % 3 == 0 {
      None
    } else {
      Some([Text(b"A"), Null, Integer(i.to_int64())])
    }
  })
  fn rebuild() -> Snapshot raise {
    Snapshot::new([
      TableImage::new(
        h,
        collations=[(0, Collation::nocase())],
        rows=slots.filter_map(row => row),
      ),
    ])
  }
  let mut seed = 39L
  fn draw(n : Int32) -> Int32 {
    seed = seed * 48271L % 2147483647L
    seed.to_int() % n
  }
  let origin = rebuild()
  let original_rows = origin.tables()
  let t = @sqlite_changeset.Changegroup::with_schema(origin)
  let p = @sqlite_changeset.Changegroup::with_schema(origin)
  let mut current = origin
  for step in 0..<128 {
    let i = draw(slots.length())
    let changes : Array[Change] = []
    let fresh : Array[Cell]? = match slots[i] {
      None => {
        let row : Array[Cell] = [Text(b"A"), Null, Integer(i.to_int64())]
        changes.push({ indirect: false, op: Insert(row), })
        Some(row)
      }
      Some(old) =>
        match draw(3) {
          0 => {
            changes.push({ indirect: false, op: Delete(old), })
            None
          }
          1 => {
            let key : Cell = if old[0] == Text(b"A") {
              Text(b"a")
            } else {
              Text(b"A")
            }
            let row = [key, old[1], old[2]]
            changes.push({ indirect: false, op: Delete(old), })
            changes.push({ indirect: false, op: Insert(row), })
            Some(row)
          }
          _ => {
            let value = Cell::int(step.to_int64())
            changes.push({
              indirect: false,
              op: Update(old~, new=[Undefined, value, Undefined]),
            })
            Some([old[0], value, old[2]])
          }
        }
    }
    slots[i] = fresh
    let expected = rebuild()
    let log = Batch::new(Changeset, [{ ..h, changes, }])
    let patch = log.to_patchset()
    let next = current.apply(log).snapshot
    let label = "seed 39 step \{step} slot \{i}"
    assert_eq(next.tables(), expected.tables(), msg=label)
    assert_eq(current.apply(patch).snapshot, expected, msg=label)
    assert_eq(current.diff(next), log, msg=label)
    assert_eq(current.diff(next, format=Patchset), patch, msg=label)
    assert_eq(origin.diff(next), origin.diff(expected), msg=label)
    t.add_batch(log)
    p.add_batch(patch)
    if step % 16 == 15 {
      cube_replay(origin, t.output(), expected)
      cube_replay(origin, p.output(), expected)
    }
    current = next
  }
  assert_eq(origin.tables(), original_rows)
}
