///|
/// Three columns. N rows, including the baseline, fit in 64N+64 bytes.
/// The largest output has N pairs of DELETE + INSERT, i.e. 6N cells.
/// Two table groups allow joint accounting of both branches.
fn perf_limits(n : Int32) -> Limits {
  Limits::new(
    max_columns=3,
    max_tables=2,
    max_cells=6 * n,
    max_bytes=64 * n + 64,
  )
}

///|
fn perf_image(
  n : Int32,
  replace~ : Bool = false,
  custom? : @sqlite_changeset.Collation,
) -> @sqlite_changeset.TableImage raise SessionError {
  let header = Table::new("t", column_count=3, pk_order=[0])
  let rows : Array[Array[Cell]] = Array::makei(n, i => {
    let key : Cell = if custom is Some(_) {
      Cell::text("K\{i}")
    } else if replace {
      Cell::real(i.to_double())
    } else {
      Integer(i.to_int64())
    }
    [key, Text(b"draft"), Integer(i.to_int64())]
  })
  let collations = match custom {
    Some(rule) => [(0, rule)]
    None => []
  }
  @sqlite_changeset.TableImage::new(header, rows~, collations~)
}

///|
fn perf_updates(
  n : Int32,
  count : Int32,
  rollback~ : Bool = false,
  custom~ : Bool = false,
  remote~ : Bool = false,
) -> Batch raise SessionError {
  let changes : Array[Change] = Array::makei(count, j => {
    let i = j * (n / count)
    let key : Cell = if custom {
      Cell::text("k\{i}")
    } else {
      Integer(i.to_int64())
    }
    let before : Cell = if rollback && j == count - 1 {
      Text(b"stale")
    } else {
      Text(b"draft")
    }
    let after : Cell = if remote { Text(b"other") } else { Text(b"ready") }
    {
      indirect: false,
      op: Update(old=[key, before, Undefined], new=[Undefined, after, Undefined]),
    }
  })
  Batch::new(Changeset, [
    Table::new("t", column_count=3, pk_order=[0], changes~),
  ])
}

///|
/// 'units' counts rows built, attempted writes, independent row pairs for
/// full diffs, changed keys for sparse diffs, or conflicts decided.
fn[A] perf_measure(
  it : @bench.T,
  n : Int32,
  operation : String,
  units : Int32,
  run : () -> A raise @sqlite_changeset.ReplayError,
) -> Unit {
  it.bench(name="snapshot n=\{n} \{operation} units=\{units}", () => {
    let result = run() catch { e => abort(Show::to_string(e)) }
    it.keep(result)
  })
  it.keep(())
}

///|
fn perf_rollback(
  base : @sqlite_changeset.Snapshot,
  batch : Batch,
  limits : Limits,
  n : Int32,
) -> @sqlite_changeset.ReplayError raise @sqlite_changeset.ReplayError {
  ignore(base.apply(batch, limits~)) catch {
    e => {
      guard e
        is Aborted(
          kind=Data,
          table_index=0,
          change_index~,
          column_index=Some(1),
        ) &&
        change_index == n - 1 else {
        raise e
      }
      return e
    }
  }
  abort("last UPDATE should abort")
}

///|
/// Count one untimed build, sparse apply and sparse diff with the same
/// comparator. The counter never influences the ordering.
fn perf_custom(it : @bench.T, n : Int32, limits : Limits) -> Unit raise {
  let mut calls = 0
  let ascii = @sqlite_changeset.Collation::nocase()
  let custom = @sqlite_changeset.Collation::custom((a, b) => {
    calls += 1
    ascii.compare(a, b)
  })
  let base = @sqlite_changeset.Snapshot::new(
    [perf_image(n, custom~)],
    limits~,
    max_rows=n,
  )
  let built = calls
  let updates = perf_updates(n, 10, custom=true)
  calls = 0
  let state = base.apply(updates, limits~)
  let applied = calls
  calls = 0
  let delta = @sqlite_changeset.diff_tables(base, state.snapshot, limits~)
  assert_eq(state.updates, 10)
  assert_eq(delta.tables[0].changes.length(), 10)
  assert_true(built > 0 && applied > 0)
  let name = "custom buildCmp=\{built} applyCmp=\{applied} diffCmp=\{calls}"
  perf_measure(it, n, name, 10, () => base.apply(updates, limits~))
}

///|
fn perf_snapshots(it : @bench.T, n : Int32) -> Unit raise {
  let limits = perf_limits(n)
  let input = [perf_image(n)]
  perf_measure(it, n, "build", n, () => {
    @sqlite_changeset.Snapshot::new(input, limits~, max_rows=n)
  })
  let base = @sqlite_changeset.Snapshot::new(input, limits~, max_rows=n)
  let sparse = perf_updates(n, 10)
  perf_measure(it, n, "apply-sparse", 10, () => base.apply(sparse, limits~))
  let dense = perf_updates(n, n)
  perf_measure(it, n, "apply-dense", n, () => base.apply(dense, limits~))
  let stale = perf_updates(n, n, rollback=true)
  perf_measure(it, n, "rollback", n, () => perf_rollback(base, stale, limits, n))
  // Only the sparse target descends from the baseline. Equal content and
  // equivalent REAL keys are measured on independently built trees.
  let equal = @sqlite_changeset.Snapshot::new(
    [perf_image(n)],
    limits~,
    max_rows=n,
  )
  perf_measure(it, n, "diff-equal", n, () => {
    @sqlite_changeset.diff_tables(base, equal, limits~)
  })
  let changed = base.apply(sparse, limits~).snapshot
  perf_measure(it, n, "diff-sparse", 10, () => {
    @sqlite_changeset.diff_tables(base, changed, limits~)
  })
  let real = @sqlite_changeset.Snapshot::new(
    [perf_image(n, replace=true)],
    limits~,
    max_rows=n,
  )
  perf_measure(it, n, "diff-replace", n, () => {
    @sqlite_changeset.diff_tables(base, real, limits~)
  })
  perf_custom(it, n, limits)
  // The two branches disagree on the same 1% of rows. Decide all conflicts
  // in a single call and keep the complete report, preview and output.
  let count = n / 100
  let lhs = perf_updates(n, count)
  let rhs = perf_updates(n, count, remote=true)
  perf_measure(it, n, "reconcile", count, () => {
    base.reconcile(lhs, rhs, limits~, decide=(_, conflict) => {
      guard conflict.local_change_index is Some(i) else { abort("missing row") }
      if i % 2 == 0 {
        Local
      } else {
        Remote
      }
    })
  })
}

///|
test "snapshot 1k" (it : @bench.T) {
  perf_snapshots(it, 1000)
}

///|
test "snapshot 10k" (it : @bench.T) {
  perf_snapshots(it, 10000)
}

///|
test "snapshot 100k" (it : @bench.T) {
  perf_snapshots(it, 100000)
}
