///|
/// Construct each packet only when its benchmark runs. No module-level
/// fixtures or SQL setup. Each measurement processes exactly 1,000 changes.
fn bench_updates(right~ : Bool = false) -> Batch raise SessionError {
  let rows : Array[Change] = Array::makei(1000, i => {
    let key = Cell::int(i.to_int64())
    let op : Op = if right {
      Update(old=[key, Undefined, Blob(b"12345678")], new=[
        Undefined,
        Undefined,
        Blob(b"87654321"),
      ])
    } else {
      Update(old=[key, Text(b"draft"), Undefined], new=[
        Undefined,
        Text(b"ready"),
        Undefined,
      ])
    }
    { indirect: false, op, }
  })
  Batch::new(Changeset, [
    Table::new("t", column_count=3, pk_columns=[0], changes=rows),
  ])
}

///|
fn bench_deletes(width : Int32) -> Bytes raise SessionError {
  let table = Table::new(
    "q",
    column_count=width,
    pk_columns=[width - 1, 0],
    changes=Array::makei(1000, i => {
      indirect: false,
      op: PatchDelete([Integer(i.to_int64()), Integer(72)]),
    }),
  )
  Batch::new(Patchset, [table]).encode()
}

///|
fn[A] measure(it : @bench.T, run : () -> A raise SessionError) -> Unit {
  it.bench(() => {
    let result = run() catch { e => abort(Show::to_string(e)) }
    it.keep(result)
  })
}

///|
test "bench decode 1000 updates" (it : @bench.T) {
  let data = bench_updates().encode()
  measure(it, () => decode(data))
}

///|
test "bench summarize 1000 updates" (it : @bench.T) {
  let data = bench_updates().encode()
  measure(it, () => summarize(data))
}

///|
test "bench stream 1000 updates in 4096 B chunks" (it : @bench.T) {
  let data = bench_updates().encode()
  measure(it, () => {
    let stream = StreamDecoder::new()
    let mut pos = 0
    let mut count = 0
    while pos < data.length() {
      let end = (pos + 4096).min(data.length())
      count += stream.push(data[pos:end]).length()
      pos = end
    }
    count + stream.finish().length()
  })
}

///|
test "bench encode 1000 updates" (it : @bench.T) {
  let batch = bench_updates()
  measure(it, () => batch.encode())
}

///|
test "bench invert 1000 updates" (it : @bench.T) {
  let batch = bench_updates()
  measure(it, () => batch.invert())
}

///|
test "bench project 1000 updates" (it : @bench.T) {
  let batch = bench_updates()
  measure(it, () => batch.to_patchset())
}

///|
test "bench summarize P DELETE C=8 K=2" (it : @bench.T) {
  let data = bench_deletes(8)
  measure(it, () => summarize(data))
}

///|
test "bench summarize P DELETE C=128 K=2" (it : @bench.T) {
  let data = bench_deletes(128)
  measure(it, () => summarize(data))
}

///|
test "bench summarize P DELETE C=2000 K=2" (it : @bench.T) {
  let data = bench_deletes(2000)
  measure(it, () => summarize(data))
}

///|
test "bench changegroup cancel 1000 pairs" (it : @bench.T) {
  let first = bench_updates()
  let last = first.invert()
  measure(it, () => {
    let group = @sqlite_changeset.Changegroup::new()
    group.add_batch(first)
    group.add_batch(last)
    group.stats()
  })
}

///|
test "bench analyze 1000 disjoint updates" (it : @bench.T) {
  let lhs = bench_updates()
  let rhs = bench_updates(right=true)
  measure(it, () => analyze_conflicts(lhs, rhs))
}

///|
test "bench three-way merge 1000 disjoint updates" (it : @bench.T) {
  let lhs = bench_updates()
  let rhs = bench_updates(right=true)
  measure(it, () => merge_three_way(lhs, rhs, policy=AbortOnConflict))
}
