# sqlite_changeset

Inspect SQLite Session logs, combine consecutive transactions and merge offline edits in pure MoonBit. No database handle, native binding or I/O is required.

```moonbit check
///|
test "merge two recordings from the same row" {
  let a = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"
  let b = b"T\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x00\x04\x02\x00\x7f\x00\x00\x04\x01\xff"
  let cost = @sqlite_changeset.summarize(a)
  assert_eq(cost.wire_bytes - cost.patch_bytes, 5)
  let group = @sqlite_changeset.Changegroup::new()
  group.add_batch(@sqlite_changeset.decode(a))
  let lhs = group.output()
  let rhs = @sqlite_changeset.decode(b)
  let m = @sqlite_changeset.merge_three_way(lhs, rhs, policy=AbortOnConflict)
  let packet = m.batch.encode()
  assert_eq(@sqlite_changeset.summarize(packet).updates, 1)
  assert_eq(m.report.resolved[0].kind, DisjointUpdateAutoMerged)
}
```

Both packets come from SQLite 3.53.4. Start with `t(id INTEGER PRIMARY KEY, v TEXT, w BLOB)` and row `(1, 'A', x'007F')`. On separate copies, change `v` to `'B'` and `w` to `x'FF'`. The merged packet writes both columns in one UPDATE against the original database. The first packet alone projects from 27 to 22 bytes by discarding one old value.

## Try it

Use MoonBit 1.0 RC3 (`59b6157b9`). The library imports only MoonBit core. From this checkout, run the MoonBit demo or build the optional offline [inspector](examples/inspector/README.md) with Node 24.22.1.

```sh
moon test --target wasm --frozen --deny-warn
moon run cmd/demo --target wasm-gc --release --frozen
node examples/inspector/build.mjs
```

Open `examples/inspector/index.html` directly. Inspect a file, compose two transactions or compare two branches. Everything stays on the device. Use synthetic packets for public demos because the inspector shows row values.

For a local dependency, put the checkout and your application in a [MoonBit workspace](https://docs.moonbitlang.com/en/latest/toolchain/moon/workspace.html). Add `"newtype-star/sqlite_changeset@0.1.0"` to the application's `moon.mod` import block. Once published, `moon add newtype-star/sqlite_changeset` resolves it from Mooncakes. In either case add `"newtype-star/sqlite_changeset"` to the `moon.pkg` imports. The default alias is `@sqlite_changeset`.

## Choose the operation

| Need | API | Contract |
| --- | --- | --- |
| Inspect an untrusted packet | `detect_format`, `decode`, `Batch::lint`, `summarize` | A marker is only a hint. A full scan validates every record. Summaries keep group counts and projection cost. |
| Transform a model | `encode`, `invert`, `to_patchset`, `filter_tables`, `concat` | Encoding validates user edits. Only a changeset (T) has old values for inversion. Concatenation preserves groups. |
| Read a large log | `visit`, `StreamDecoder` | Stop early or push chunks and finish at EOF. Events carry absolute byte offsets. |
| Combine transactions in sequence | `Changegroup` | Add complete T logs or complete patchsets (P) in order. A failed add leaves the previous result intact. |
| Reconcile two branches | `analyze_conflicts`, `merge_three_way` | Start both branches at the same database. Independent columns survive. Preferences select only competing writes. |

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

The reader holds the active header and at most one unfinished row. Drain each `push` result before feeding the next chunk. A whole-buffer decode borrows TEXT and BLOB payloads. Use `batch.detach()` before keeping a small selection from a large buffer. Table names and primary-key vectors own their bytes.

## Compatibility and errors

| Input | Compatible (default) | Strict |
| --- | --- | --- |
| Empty packet | Empty T, or P with `format=Patchset` | Same |
| Empty or non-UTF-8 name, sparse PK ordinals, empty group | Preserve and lint | Reject |
| Non-minimal length | Read and lint, re-encode minimally | Reject |
| T UPDATE with a new key, P UPDATE with keys only | Preserve and lint | Reject |
| Invalid field roles, mixed T/P groups, definite overflow | Reject | Reject |

The defaults are 16 MiB, 2,000 columns per group, 1,000,000 wire slots and 4,096 groups. `Limits::new` overrides individual budgets. `Limits::unlimited()` retains index and protocol bounds. Errors contain positions and counts. The payload model and its debug representation can contain sensitive data.

```moonbit check
///|
test "handle a short packet without logging data" {
  let result = Ok(@sqlite_changeset.decode(b"T")) catch { e => Err(e) }
  guard result is Err(error) else { fail("missing column count") }
  assert_eq(error.code(), UnexpectedEof)
  assert_eq(error.offset(), Some(1))
}
```

Normalize sequential packets before rollback. A duplicate group warning is a useful signal. A log cannot describe every database constraint, collation or side effect. Read the [compatibility notes](docs/compatibility.md) for key representation changes, NOCASE, generated columns, signed zero and differences from the SQLite C changegroup.

## Verification

Local release runs used Windows x64 for wasm, wasm-gc and JS, plus Linux under WSL with GCC 15.2.0 for native. Each backend passed 67 tests, including the three examples above, and printed the same demo output. All 275 binary commands produced identical results on all four. These are local results. The [workflow](.github/workflows/ci.yml) runs the gates on Linux.

| Check | Observed with seed 39 |
| --- | --- |
| SQLite 3.53.4 differential | 3,000 distinct T packets and matching P packets, plus 12 boundary cases |
| Sequential transactions | 2,000 chains of 2–6 steps, 8,000 transactions, both formats replayed and merged T rolled back |
| Concurrent edits | 330 branch pairs across 11 scenarios, both formats and three policies |
| Streaming | 37 bytewise inputs, 16 known faults, 256 randomly split packets and 256 truncated counterparts |
| Robustness | 10,000 deterministic perturbations and 1,125 prefixes, 10/10 logic mutations detected |
| Native SQLite C reference | Byte equality on 86 inversions, 28 T and 28 P compositions within shared semantics |
| Instrumented library | 1,372/1,382 points (99.28%) on wasm, excluding the separately executed demo |

A separate Windows run with seed `20261227` passed 10,000 distinct changesets and corresponding patchsets, 5,000 chains (20,000 transactions), 1,100 branch pairs, 512 randomly chunked packets with matching truncations and 50,000 perturbations. See the [exact commands](harness/README.md#extended-run) to reproduce it.

### Performance snapshot

Mean elapsed time for a complete 1,000-row operation on a Core Ultra 5 225H, release mode.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 416.48 µs | 151.23 µs | 335.33 µs | 262.78 µs |
| Summarize T | 339.02 µs | 109.99 µs | 271.71 µs | 159.25 µs |
| Stream T at 4 KiB | 442.04 µs | 192.66 µs | 344.58 µs | 294.23 µs |
| Merge disjoint updates | 2.13 ms | 637.45 µs | 1.42 ms | 1.40 ms |

Node 24.22.1, 200,000 INSERTs, 14,200,007 input bytes. Median of seven rounds with one result retained per process. The input is already live. GC deltas are noisy and do not measure peak memory.

| Operation | Additional heap after GC | Throughput |
| --- | ---: | ---: |
| Decode | 90,120,800 B | 164.11 MiB/s |
| Summarize | 11,048 B | 259.93 MiB/s |
| Stream and consume | 17,496 B | 200.10 MiB/s |

See [all 12 benchmarks and methodology](docs/benchmarks.md), the [verification commands](harness/README.md) and the [generated interface](pkg.generated.mbti).

## License

[Apache-2.0](LICENSE). The codec is written in MoonBit. SQLite provides the protocol reference and generated test data. See [sources and licenses](docs/sources.md) and [release notes](CHANGELOG.md).
