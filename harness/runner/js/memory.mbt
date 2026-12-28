///|
/// Keep exactly one result live in the child process. The caller separately
/// retains the input, which is already included in every baseline.
priv struct Retained {
  mut batch : @cs.Batch?
  mut summary : @cs.Summary?
  mut stream : @cs.StreamDecoder?
  mut consumed : Int32
}

///|
let retained : Retained = {
  batch: None,
  summary: None,
  stream: None,
  consumed: 0,
}

///|
#export_name("keptRows")
pub fn kept_rows() -> Int32 {
  if retained.batch is Some(batch) {
    return batch.tables.fold(init=0, (n, t) => n + t.changes.length())
  }
  if retained.summary is Some(s) {
    return s.changes
  }
  if retained.stream is Some(_) {
    return retained.consumed
  }
  0
}

///|
fn consume(
  mode : Int32,
  data : Bytes,
  block : Int32,
) -> Unit raise @cs.SessionError {
  match mode {
    0 => ()
    1 => retained.batch = Some(@cs.decode(data))
    2 => retained.summary = Some(@cs.summarize(data))
    3 => {
      guard block > 0 else { abort("chunk size must be positive") }
      let stream = @cs.StreamDecoder::new()
      let mut at = 0
      let mut rows = 0
      while at < data.length() {
        let end = at + block.min(data.length() - at)
        for event in stream.push(data[at:end]) {
          if event is Row(..) {
            rows += 1
          }
        }
        at = end
      }
      guard stream.finish() is [End(offset~)] &&
        offset == data.length().to_int64() else {
        abort("stream end")
      }
      retained.stream = Some(stream)
      retained.consumed = rows
    }
    _ => abort("unknown memory benchmark")
  }
}

///|
#export_name("retain")
pub fn retain(mode : Int32, data : Bytes, block : Int32) -> Unit {
  retained.batch = None
  retained.summary = None
  retained.stream = None
  retained.consumed = 0
  consume(mode, data, block) catch {
    e => abort(Show::to_string(e))
  }
}

///|
/// Keep the typed inputs live in a closure for every sample. The driver
/// clears only the result before taking the next post-GC baseline.
priv enum MemoryResult {
  Built(@cs.Snapshot)
  Applied(@cs.ApplyResult)
  RolledBack(@cs.Snapshot, @cs.ReplayError)
  Delta(@cs.Batch)
  Resolved(@cs.Reconciliation)
}

///|
priv struct SnapshotProbe {
  mut run : (() -> MemoryResult raise @cs.ReplayError)?
  mut result : MemoryResult?
  mut input_bytes : Int32
  mut build_calls : Int32
  mut calls : Int32
}

///|
let probe_state : SnapshotProbe = {
  run: None,
  result: None,
  input_bytes: 0,
  build_calls: 0,
  calls: 0,
}

///|
/// Mirror snapshot_bench_test.mbt in this independent JS consumer. All
/// data construction, wire size accounting and verification are untimed.
fn memory_image(
  n : Int32,
  custom~ : Bool = false,
  replace~ : Bool = false,
) -> @cs.TableImage raise @cs.SessionError {
  let rows : Array[Array[@cs.Cell]] = Array::makei(n, i => {
    let key : @cs.Cell = if custom {
      @cs.Cell::text("K\{i}")
    } else if replace {
      @cs.Cell::real(i.to_double())
    } else {
      Integer(i.to_int64())
    }
    [key, Text(b"draft"), Integer(i.to_int64())]
  })
  let header = @cs.Table::new("t", column_count=3, pk_order=[0])
  if !custom {
    return @cs.TableImage::new(header, rows~)
  }
  let ascii = @cs.Collation::nocase()
  let rule = @cs.Collation::custom((a, b) => {
    probe_state.calls += 1
    ascii.compare(a, b)
  })
  @cs.TableImage::new(header, rows~, collations=[(0, rule)])
}

///|
fn memory_updates(
  n : Int32,
  count : Int32,
  rollback~ : Bool = false,
  custom~ : Bool = false,
  remote~ : Bool = false,
) -> @cs.Batch raise @cs.SessionError {
  let changes : Array[@cs.Change] = Array::makei(count, j => {
    let i = j * (n / count)
    let key : @cs.Cell = if custom {
      @cs.Cell::text("k\{i}")
    } else {
      Integer(i.to_int64())
    }
    let before : @cs.Cell = if rollback && j == count - 1 {
      Text(b"stale")
    } else {
      Text(b"draft")
    }
    let after : @cs.Cell = if remote { Text(b"other") } else { Text(b"ready") }
    {
      indirect: false,
      op: Update(old=[key, before, Undefined], new=[Undefined, after, Undefined]),
    }
  })
  @cs.Batch::new(Changeset, [
    @cs.Table::new("t", column_count=3, pk_order=[0], changes~),
  ])
}

///|
fn memory_case(
  name : String,
  n : Int32,
) -> (() -> MemoryResult raise @cs.ReplayError) raise {
  guard n >= 100 && n <= 100000 else { abort("invalid snapshot row count") }
  let limits = @cs.Limits::new(
    max_columns=3,
    max_tables=2,
    max_cells=6 * n,
    max_bytes=64 * n + 64,
  )
  if name == "build" {
    let input = [memory_image(n)]
    return () => Built(@cs.Snapshot::new(input, limits~, max_rows=n))
  }
  let custom = name == "custom"
  let base = @cs.Snapshot::new([memory_image(n, custom~)], limits~, max_rows=n)
  probe_state.build_calls = probe_state.calls
  match name {
    "diff-equal" | "diff-replace" | "diff-sparse" => {
      let target = if name == "diff-sparse" {
        base.apply(memory_updates(n, 10), limits~).snapshot
      } else {
        let image = memory_image(n, replace=name == "diff-replace")
        @cs.Snapshot::new([image], limits~, max_rows=n)
      }
      () => Delta(@cs.diff_tables(base, target, limits~))
    }
    "reconcile" => {
      let lhs = memory_updates(n, n / 100)
      let rhs = memory_updates(n, n / 100, remote=true)
      probe_state.input_bytes = lhs.summarize().wire_bytes +
        rhs.summarize().wire_bytes
      () => {
        Resolved(
          base.reconcile(lhs, rhs, limits~, decide=(_, conflict) => {
            guard conflict.local_change_index is Some(i) else {
              abort("missing row")
            }
            if i % 2 == 0 {
              Local
            } else {
              Remote
            }
          }),
        )
      }
    }
    "apply-sparse" | "apply-dense" | "custom" | "rollback" => {
      let count = if name == "apply-sparse" || custom { 10 } else { n }
      let rollback = name == "rollback"
      let batch = memory_updates(n, count, custom~, rollback~)
      probe_state.input_bytes = batch.summarize().wire_bytes
      if !rollback {
        return () => Applied(base.apply(batch, limits~))
      }
      () => {
        ignore(base.apply(batch, limits~)) catch {
          e => return RolledBack(base, e)
        }
        abort("last UPDATE should abort")
      }
    }
    _ => abort("unknown snapshot benchmark")
  }
}

///|
#export_name("prepareSnapshot")
pub fn prepare_snapshot(name : String, n : Int32) -> Unit {
  probe_state.result = None
  probe_state.run = None
  probe_state.input_bytes = 0
  probe_state.build_calls = 0
  probe_state.calls = 0
  probe_state.run = Some(memory_case(name, n)) catch {
    e => abort(Show::to_string(e))
  }
}

///|
#export_name("retainSnapshot")
pub fn retain_snapshot(keep : Bool) -> Unit {
  probe_state.result = None
  probe_state.calls = 0
  if keep {
    guard probe_state.run is Some(run) else { abort("missing benchmark") }
    probe_state.result = Some(run()) catch { e => abort(Show::to_string(e)) }
  }
}

///|
/// Inspect the retained result only after the final GC and RSS sample.
fn memory_stats(result : MemoryResult) -> Json raise @cs.SessionError {
  match result {
    Built(state) => { "rows": state.tables()[0].rows.length() }
    Applied(out) => { "updates": out.updates, "conflicts": out.conflicts }
    RolledBack(base, error) => {
      guard error
        is Aborted(
          kind=Data,
          table_index=0,
          change_index~,
          column_index=Some(1),
        ) else {
        abort(Show::to_string(error))
      }
      let rows = base.tables()[0].rows
      for row in rows {
        guard row[1] == Text(b"draft") else { abort("rollback leaked a write") }
      }
      { "unchanged": rows.length(), "failedAt": change_index }
    }
    Delta(batch) => {
      let summary = batch.summarize()
      {
        "inserts": summary.inserts,
        "updates": summary.updates,
        "deletes": summary.deletes,
        "outputBytes": summary.wire_bytes,
      }
    }
    Resolved(out) => {
      guard out.pending == 0 && out.from_base is Some(batch) else {
        abort("incomplete reconciliation")
      }
      let summary = batch.summarize()
      {
        "conflicts": out.report.conflicts.length(),
        "updates": summary.updates,
        "outputBytes": summary.wire_bytes,
      }
    }
  }
}

///|
#export_name("snapshotStats")
pub fn snapshot_stats() -> String {
  guard probe_state.result is Some(result) else { abort("no live result") }
  let details = memory_stats(result) catch { e => abort(Show::to_string(e)) }
  let stats : Json = {
    "inputBytes": probe_state.input_bytes,
    "buildCmp": probe_state.build_calls,
    "runCmp": probe_state.calls,
    "result": details,
  }
  stats.stringify()
}
