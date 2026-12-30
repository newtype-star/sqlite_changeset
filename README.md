# sqlite_changeset

Read a SQLite Session log, replay it against an immutable snapshot and resolve offline edits one conflict at a time. The library is pure MoonBit. It needs only MoonBit core and runs on Wasm, Wasm GC, JavaScript and native targets.

[Live conflict workbench](https://newtype-star.github.io/sqlite_changeset/) · [Package docs on mooncakes.io](https://mooncakes.io/docs/newtype-star/sqlite_changeset)

## Resolve two offline edits

Two people start with note 7, titled `Draft`. Both change its title and priority. Only the local editor changes its cover. Keep the local title, take the remote priority and let the independent cover edit through.

```moonbit check
///|
test "send each replica the delta from its own state" {
  let h = @sqlite_changeset.Table::new("notes", column_count=4, pk_order=[0])
  fn image(
    title : Bytes,
    priority : Int64,
    cover : Bytes,
  ) -> @sqlite_changeset.Snapshot raise @sqlite_changeset.ReplayError {
    @sqlite_changeset.Snapshot::new([
      @sqlite_changeset.TableImage::new(
        h,
        rows=[[Integer(7), Text(title), Integer(priority), Blob(cover)]],
        integer_pk=true,
        not_null=[1],
      ),
    ])
  }
  let base = image(b"Draft", 1, b"\x00\xff")
  let left = image(b"Field guide", 2, b"LE")
  let remote = image(b"Atlas", 4, b"\x00\xff")
  // If the logs came from SQLite, use decode(bytes) for each instead.
  let lhs = base.diff(left)
  let rhs = base.diff(remote)
  let review = base.reconcile(lhs, rhs)
  assert_eq(review.pending, 2)
  assert_eq(review.from_base, None)

  let result = base.reconcile(lhs, rhs, decide=(table, issue) => {
    assert_eq(table, b"notes")
    match issue.column_index {
      Some(1) => Local
      Some(2) => Remote
      _ => Pending
    }
  })
  guard result.from_base is Some(packet) else { fail("unresolved") }
  let merged = image(b"Field guide", 4, b"LE")
  assert_eq(result.preview, merged)
  assert_eq(base.apply(packet).snapshot, merged)
  assert_eq(left.apply(left.diff(merged)).snapshot, merged)
  assert_eq(remote.apply(remote.diff(merged)).snapshot, merged)
}
```

**Match each packet to its starting state.** `from_base` belongs on an unchanged copy of the common baseline. For an edited replica, encode `result.local_state.diff(result.preview)` or its remote counterpart. Check that the file still matches the expected starting state inside a write transaction. A successful SQLite apply alone does not establish that you reached the intended state.

Each `Conflict` indexes `local_diff` and `remote_diff`, the two normalized changesets. `Local`, `Remote` and `KeepBase` select a value. `Pending` shows the baseline value and withholds the packet. A decision can select a whole row, an entire primary-key tuple or one non-key column. When the last decision fits the state and output budgets, `from_base` is present even if its encoded length is zero.

## Try it

From your application directory, install the package from mooncakes.io.

```sh
moon add newtype-star/sqlite_changeset
```

Add `"newtype-star/sqlite_changeset"` to the `import` block in `moon.pkg`. The default alias is `@sqlite_changeset`.

To use a local checkout, put this library and your application in a [MoonBit workspace](https://docs.moonbitlang.com/en/latest/toolchain/moon/workspace.html) and import `"newtype-star/sqlite_changeset@0.2.0"` in the application's `moon.mod`. Use MoonBit 1.0 RC3 (`59b6157b9`).

Run the following in a source checkout. The Node examples require `node:sqlite` with Session and preupdate support. CI uses Node 24.22.1. No npm packages are required.

```sh
moon test --target wasm --release --frozen --deny-warn
moon run cmd/demo --target wasm-gc --release --frozen --deny-warn
node examples/dual_sync/run.mjs
node examples/inspector/build.mjs
node examples/inspector/test_ui.mjs
```

- **Two real databases.** `examples/dual_sync` records changesets and patchsets in separate SQLite files. It checks mixed decisions, a NOCASE key replacement, a failed commit, retry and zero-byte replay. The target is also constructed independently in SQL.
- **Offline workbench.** Open `examples/inspector/index.html` after building. In **Choose by column & row**, pick Local for C1, Remote for C2 and Keep base for the second row. The page replays the encoded downloads before offering them. It can also inspect one packet, compose transactions or compare branches without a snapshot. Inputs stay in the tab. Use synthetic data in public demos.
- **Source archive.** The distributed library includes tests and documentation. The demo, both examples and the verification harness live in the source checkout.

## Match rows without losing stored values

A changeset (T) includes old non-key values. A patchset (P) omits them. **A patchset cannot authenticate the branch baseline.** Its update and delete keys are locators. In strict branch replay, T old slots must match the stored values exactly. Ordinary `apply` compares old non-keys using their column rules.

```moonbit check
///|
test "compare text logically but persist a new spelling exactly" {
  let h = @sqlite_changeset.Table::new("t", column_count=2, pk_order=[0])
  let nocase = @sqlite_changeset.Collation::nocase()
  assert_eq(nocase.compare(b"A", b"a"), 0)
  fn state(
    key : Bytes,
  ) -> @sqlite_changeset.Snapshot raise @sqlite_changeset.ReplayError {
    @sqlite_changeset.Snapshot::new([
      @sqlite_changeset.TableImage::new(h, rows=[[Text(key), Integer(1)]], collations=[
        (0, nocase),
      ]),
    ])
  }
  let before = state(b"A")
  let after = state(b"a")
  let delta = @sqlite_changeset.diff_tables(before, after)
  let replay = @sqlite_changeset.apply(before, delta)
  assert_eq((replay.deletes, replay.inserts), (1, 1))
  assert_eq(replay.snapshot, after)
  assert_eq(after.apply(before.invert(delta)).snapshot, before)
  assert_eq(before.diff(after, format=Patchset), delta.to_patchset())
}
```

A SQLite UPDATE uses its key to find a row. To store another spelling or another numeric representation at the same logical key, the diff emits an adjacent DELETE and INSERT. A T UPDATE with explicit new keys and non-key writes still locates the **old** key and ignores those new keys. A single native Session can record a self-conflicting INSERT and UPDATE for a NOCASE spelling edit. Resolve it in `apply` and diff from the original base, or diff against the independently verified final image.

## Replay conflicts in order

```moonbit check
///|
test "inspect the current row before replacing stale data" {
  let h = @sqlite_changeset.Table::new("t", column_count=3, pk_order=[0])
  let base = @sqlite_changeset.Snapshot::new([
    @sqlite_changeset.TableImage::new(h, rows=[[Integer(1), Text(b"X"), Null]]),
  ])
  // SQLite 3.53.4 recorded a change from A to B, leaving column 2 alone.
  let input = @sqlite_changeset.decode(
    b"\x54\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00",
  )
  let result = base.apply(input, on_conflict=event => {
    if event.kind == Data &&
      event.column_index == Some(1) &&
      event.current == Some([Integer(1), Text(b"X"), Null]) {
      Replace
    } else {
      Abort
    }
  })
  assert_eq((result.updates, result.replaced, result.conflicts), (1, 1, 1))
  assert_eq(result.snapshot.tables()[0].rows, [[Integer(1), Text(b"B"), Null]])
  assert_eq(base.tables()[0].rows[0][1], Text(b"X"))
}
```

The default is `Abort`. `Omit` skips one record. `Replace` is allowed for `Data` and `KeyConflict`. A forced write that violates a required column produces a separate `Constraint` event. Choosing `Omit` there preserves the prior row. Failed calls publish no partial state. See [the replay contract](docs/compatibility.md#ordered-replay) for deliberate differences from SQLite.

## Compose transactions without a snapshot

Start with `t(id INTEGER PRIMARY KEY, v TEXT, w BLOB)` and row `(1, 'A', x'007F')`. One replica edits `v` twice, A → B → C. Another changes `w`. First combine the two consecutive edits with `Changegroup`. Then merge that result with the independent edit.

```moonbit check
///|
test "compose two local transactions before merging a remote edit" {
  fn edit(
    col : Int32,
    before : @sqlite_changeset.Cell,
    after : @sqlite_changeset.Cell,
  ) -> @sqlite_changeset.Batch raise @sqlite_changeset.SessionError {
    let old = [@sqlite_changeset.Integer(1), Undefined, Undefined]
    let new = [@sqlite_changeset.Undefined, Undefined, Undefined]
    old[col] = before
    new[col] = after
    let t = @sqlite_changeset.Table::new("t", column_count=3, pk_order=[0], changes=[
      { indirect: false, op: Update(old~, new~), },
    ])
    @sqlite_changeset.Batch::new(Changeset, [t])
  }

  let group = @sqlite_changeset.Changegroup::new()
  group.add_batch(edit(1, Text(b"A"), Text(b"B")))
  group.add_batch(edit(1, Text(b"B"), Text(b"C")))
  let remote = edit(2, Blob(b"\x00\x7f"), Blob(b"\xff"))
  let merged = @sqlite_changeset.merge_three_way(
    group.output(),
    remote,
    policy=AbortOnConflict,
  )
  assert_eq(merged.report.resolved[0].kind, DisjointUpdateAutoMerged)
  assert_eq(merged.batch.tables[0].changes, [
    {
      indirect: false,
      op: Update(old=[Integer(1), Text(b"A"), Blob(b"\x00\x7f")], new=[
        Undefined,
        Text(b"C"),
        Blob(b"\xff"),
      ]),
    },
  ])
  let bytes = merged.batch.encode()
  assert_eq(@sqlite_changeset.decode(bytes).invert().invert(), merged.batch)
  assert_eq(@sqlite_changeset.summarize(bytes).dropped_old_values, 2)
  assert_eq(merged.batch.to_patchset().encode().length(), 24)
}
```

Pass the output of `merged.batch.encode()` to SQLite once, on the original database. Omitting a column uses `Undefined`. A stored SQL NULL uses `Null`.

## Where it fits

The first two links identify the source revisions used for comparison.

| Project | Input | Result |
| --- | --- | --- |
| [mizchi/litestream](https://github.com/mizchi/sqlike/blob/6b38e2f0f882e1198766ef70e03b1747eb5b58f1/packages/litestream/src/protocol.mbt#L126-L215) | A T packet | Decoded changes as JSON text |
| [mizchi/sqlike](https://github.com/mizchi/sqlike/blob/6b38e2f0f882e1198766ef70e03b1747eb5b58f1/packages/sqlike/src/full/changeset.mbt#L49-L153) | Two sqlike snapshots | A T diff for binary sync |
| `newtype-star/sqlite_changeset` | T or P bytes, chunks or typed records | Typed records, streaming events, immutable snapshots, per-conflict choices and binary corrections |

## Choose the operation

| Need | Package functions | Methods and constructors |
| --- | --- | --- |
| Describe a table and its text order | — | `TableImage::new`, `Collation::binary`, `nocase`, `rtrim`, `custom`, `compare` |
| Materialize or export a baseline | — | `Snapshot::new`, `Snapshot::tables` |
| Replay, diff or undo from a baseline | `apply`, `diff_tables` | `Snapshot::apply`, `Snapshot::diff`, `Snapshot::invert` |
| Decide conflicts from the same base | — | `Snapshot::reconcile` |
| Inspect a packet or model | `detect_format`, `decode`, `summarize` | `Batch::lint`, `Batch::summarize` |
| Build and transform | `encode`, `invert`, `to_patchset` (also exported as functions) | `Batch::new`, `Batch::encode`, `Batch::invert`, `Batch::to_patchset`, `Batch::filter_tables`, `Batch::concat`, `Batch::detach` |
| Read records incrementally | `visit` | `StreamDecoder::new`, `StreamDecoder::push`, `StreamDecoder::finish` |
| Compose transactions in order | — | `Changegroup::new`, `Changegroup::with_schema`, `Changegroup::add_bytes`, `Changegroup::add_batch`, `Changegroup::output`, `Changegroup::encode`, `Changegroup::stats` |
| Compare or merge branches | `analyze_conflicts`, `merge_three_way` | — |

- `summarize(bytes)` counts source bytes. `Batch::summarize` measures canonical encoding. `Batch::concat` preserves group boundaries. `Changegroup` combines records by key and keeps the previous state on failure.
- `invert` and `to_patchset` both require T. Passing P raises `ExpectedChangeset`, even for an empty P. Projection discards old non-key values.
- `Table::new` takes `pk_order` in SQL declaration order. For `PRIMARY KEY(c, a)` on `(a, b, c)`, pass `pk_order=[2, 0]`. `Table::pk_order()` returns that order. `Table::pk_columns()` returns `[0, 2]`, the order of values in `PatchDelete`. A `TableSummary` has `pk_order()`, a physical `pk_columns` field, `is_pk(i)`, `name_utf8()` and `name_lossy()`.
- Each `Conflict` uses zero-based positions in the two **normalized** branches. A replacement points to its DELETE. `analyze_conflicts` reports a key move that would collide under both preferences. `merge_three_way` checks the selected policy's targets. Pass `on_conflict=fn(report) { ... }` to receive that policy's full report before an unresolved conflict raises.

```moonbit check
///|
test "one-byte chunks and an explicit end of input" {
  let bytes = b"T\x01\x01t\x00\x12\x00\x03\x01k"
  let decoder = @sqlite_changeset.StreamDecoder::new()
  let mut rows = 0
  for i in 0..<bytes.length() {
    for event in decoder.push(bytes[i:i + 1]) {
      if event is Row(..) {
        rows += 1
      }
    }
  }
  assert_eq(rows, 1)
  assert_eq(decoder.finish(), [End(offset=10L)])
}
```

The reader holds the active header and at most one unfinished row. Drain each `push` result before feeding the next chunk. A whole-buffer decode borrows TEXT and BLOB payloads. Use `batch.detach()` before keeping a small selection from a large buffer. Table names and primary-key vectors own their bytes. Finishing or failing a stream releases its pending buffers. A later call returns a fresh `StreamClosed` error at the same absolute position, independent of chunk boundaries.

## Compatibility and errors

| Input | Compatible (default) | Strict |
| --- | --- | --- |
| Empty packet | Empty T, or P with `format=Patchset` | Same |
| Empty or non-UTF-8 name, sparse PK ordinals, empty group | Preserve and lint | Reject |
| Non-minimal length | Read and lint, re-encode minimally | Reject |
| T UPDATE with a new key, P UPDATE with keys only | Preserve and lint | Reject |
| Invalid field roles, mixed T/P groups, definite overflow | Reject | Reject |

The defaults are 16 MiB, 2,000 columns per group, 1,000,000 wire slots and 4,096 groups. `Limits::new` overrides individual budgets. `Limits::unlimited()` retains index and protocol bounds. Group additions and both branches charge cumulative input, including cancelled rows. Errors report the configured budget and the total observed at the point of failure. The payload model and its debug representation can contain sensitive data.

```moonbit check
///|
test "handle a short packet without logging data" {
  let result = Ok(@sqlite_changeset.decode(b"T")) catch { e => Err(e) }
  guard result is Err(error) else { fail("missing column count") }
  assert_eq(error.code(), UnexpectedEof)
  assert_eq(error.offset(), Some(1))
}
```

`Batch` equality and display use the format and tables. `Batch::lint` drops source notes outside the current table, row or column bounds. After replacing or reordering records, construct a new `Batch` to discard old source offsets.

Use `base.invert(t)` for the net rollback of consecutive changesets with an exact starting image. Normalize sequential packets before using `Batch::invert`. A duplicate group warning is a useful signal. A log cannot describe every database constraint, collation or side effect. Read the [compatibility notes](docs/compatibility.md) for key representation changes, NOCASE, generated columns, signed zero and differences from the SQLite C changegroup.

## Verification

The local test matrix covers Wasm, Wasm GC and JS on Windows x64, plus the same three and native GCC on openKylin under WSL. Each target runs 147 tests, including all six examples on this page. The four runners agree byte for byte on 425 framed commands.

| Check | Seed 39 or fixed fixtures |
| --- | --- |
| SQLite 3.53.4 codec | 3,000 distinct T packets and matching P packets, plus 12 boundaries |
| C `sqlite3changeset_apply_v2` | 3,000 distinct baseline/log pairs, 500 per stratum. Compare typed states, callbacks, counts and rollback |
| Separate native and library expectations | 68 fixed cases, including delayed constraints, rowid affinity, explicit keys and self-conflicting NOCASE logs |
| Replay of generated deltas | 36 independent forks and 540 C applications, plus two signed-zero replays |
| Sequential transactions | 2,000 chains, 8,000 transactions, both formats |
| Concurrent edits without an image | 330 pairs across 11 scenarios and 12 fixed pairs |
| Streaming and robustness | 37 bytewise inputs, 16 faults, 256 random splits and truncations, 10,000 perturbations, 1,125 prefixes per mode |
| Original C byte checks | 86 inversions and 28 compositions per format |
| Regression gates | 29/29 logic mutations detected. Wasm covered 2,468/2,479 production points (99.56%) |

A second seed (`20261228`) exercised 12,000 additional C replay cases. The [compatibility notes](docs/compatibility.md) describe the generated domain, fixed counterexamples and error coordinates. See [benchmarks](docs/benchmarks.md) for 1k, 10k and 100k rows, comparison counts, heap retention and process memory. In a source checkout, `harness/README.md` gives the commands to rerun each check.

## License

[Apache-2.0](LICENSE). The codec is written in MoonBit. SQLite provides the protocol reference and generated test data. See [sources and licenses](docs/sources.md) and [release notes](CHANGELOG.md).
