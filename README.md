# sqlite_changeset

Inspect SQLite Session logs, combine consecutive transactions and merge offline edits in pure MoonBit. No database handle, native binding or I/O is required.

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

The first two links point to the specific MoonBit source revisions compared here. T denotes a changeset and P denotes a patchset.

| Project | Input | Result |
| --- | --- | --- |
| [mizchi/litestream](https://github.com/mizchi/sqlike/blob/6b38e2f0f882e1198766ef70e03b1747eb5b58f1/packages/litestream/src/protocol.mbt#L126-L215) | A T packet | Decoded changes as JSON text |
| [mizchi/sqlike](https://github.com/mizchi/sqlike/blob/6b38e2f0f882e1198766ef70e03b1747eb5b58f1/packages/sqlike/src/full/changeset.mbt#L49-L153) | Two sqlike snapshots | A T diff for binary sync |
| `newtype-star/sqlite_changeset` | T or P bytes, chunks or typed records | A typed model, encoded packet, stream of events, summary or branch merge |

## Try it

Use MoonBit 1.0 RC3 (`59b6157b9`). The library imports only MoonBit core. From this checkout, run the MoonBit demo or build the optional offline [inspector](https://github.com/newtype-star/sqlite_changeset/blob/main/examples/inspector/README.md) with Node 24.22.1. The demo projects the first edit above from 27 to 22 bytes, discarding one old value.

```sh
moon test --target wasm --frozen --deny-warn
moon run cmd/demo --target wasm-gc --release --frozen
node examples/inspector/build.mjs
node examples/inspector/test_ui.mjs
```

Open `examples/inspector/index.html` directly. Inspect a file, compose two transactions or compare two branches. Everything stays on the device. Use synthetic packets for public demos because the inspector shows row values.

For a local dependency, put the checkout and your application in a [MoonBit workspace](https://docs.moonbitlang.com/en/latest/toolchain/moon/workspace.html). Add `"newtype-star/sqlite_changeset@0.1.0"` to the application's `moon.mod` import block. Once published, `moon add newtype-star/sqlite_changeset` resolves it from Mooncakes. In either case add `"newtype-star/sqlite_changeset"` to the `moon.pkg` imports. The default alias is `@sqlite_changeset`.

## Choose the operation

| Need | Package functions | Methods and constructors |
| --- | --- | --- |
| Inspect a packet or model | `detect_format`, `decode`, `summarize` | `Batch::lint`, `Batch::summarize` |
| Build and transform | `encode`, `invert`, `to_patchset` (also exported as functions) | `Batch::new`, `Batch::encode`, `Batch::invert`, `Batch::to_patchset`, `Batch::filter_tables`, `Batch::concat`, `Batch::detach` |
| Read records incrementally | `visit` | `StreamDecoder::new`, `StreamDecoder::push`, `StreamDecoder::finish` |
| Compose transactions in order | — | `Changegroup::new`, `Changegroup::add_bytes`, `Changegroup::add_batch`, `Changegroup::output`, `Changegroup::encode`, `Changegroup::stats` |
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

Normalize sequential packets before rollback. A duplicate group warning is a useful signal. A log cannot describe every database constraint, collation or side effect. Read the [compatibility notes](docs/compatibility.md) for key representation changes, NOCASE, generated columns, signed zero and differences from the SQLite C changegroup.

## Verification

Local release tests passed on all four targets under WSL Linux with GCC 15.2.0, and on wasm, wasm-gc and JS under Windows x64. Each target passed 86 tests, including the three examples above, and printed the same demo output. All 275 binary commands produced identical results on all four. These are local results. The [workflow](https://github.com/newtype-star/sqlite_changeset/blob/main/.github/workflows/ci.yml) runs the gates on Linux.

| Check | Observed with seed 39 |
| --- | --- |
| SQLite 3.53.4 differential | 3,000 distinct T packets and matching P packets, plus 12 boundary cases |
| Sequential transactions | 2,000 chains of 2–6 steps, 8,000 transactions, both formats replayed and merged T rolled back |
| Concurrent edits | 330 branch pairs across 11 scenarios, both formats and three policies, plus 12 fixed pairs with normalized coordinates |
| Streaming | 37 bytewise inputs, 16 known faults, 256 randomly split packets and 256 truncated counterparts |
| Robustness | 10,000 deterministic perturbations and 1,125 prefixes in each of Compatible and Strict, 10/10 logic mutations detected |
| Native SQLite C reference | 142 byte comparisons passed, covering 86 inversions, 28 T and 28 P compositions within shared semantics |
| Instrumented library | 1,495/1,506 points (99.27%) on wasm, excluding the separately executed demo |

A separate Windows run with seed `20261227` passed 10,000 distinct changesets and corresponding patchsets, 5,000 chains (20,000 transactions), 1,100 branch pairs, 512 randomly chunked packets with matching truncations and 50,000 perturbations. The failure reducer also preserved the requested `InvalidTag` while removing superfluous bytes. See the [exact commands](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/README.md#extended-run) to reproduce it.

### Performance snapshot

Mean elapsed time for a complete 1,000-row operation on a Core Ultra 5 225H, release mode.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 393.35 µs | 147.46 µs | 277.83 µs | 257.96 µs |
| Summarize T | 421.18 µs | 155.07 µs | 236.42 µs | 156.29 µs |
| Stream T at 4 KiB | 431.10 µs | 172.35 µs | 341.01 µs | 292.83 µs |
| Merge disjoint updates | 1.70 ms | 533.11 µs | 1.14 ms | 1.27 ms |

Node 24.22.1, 200,000 INSERTs, 14,200,007 input bytes. Median of seven rounds with one result retained per process. The input is already live. GC deltas are noisy and do not measure peak memory.

| Operation | Additional heap after GC | Throughput |
| --- | ---: | ---: |
| Decode | 90,118,488 B | 148.18 MiB/s |
| Summarize | 12,072 B | 222.65 MiB/s |
| Stream and consume | 17,264 B | 182.61 MiB/s |

See [all 12 benchmarks and methodology](docs/benchmarks.md), the [verification commands](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/README.md) and the [generated interface](pkg.generated.mbti).

## License

[Apache-2.0](LICENSE). The codec is written in MoonBit. SQLite provides the protocol reference and generated test data. See [sources and licenses](docs/sources.md) and [release notes](CHANGELOG.md).
