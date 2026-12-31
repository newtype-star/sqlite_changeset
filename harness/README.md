# Reproducing the checks

Run these from the root of the source checkout. The package ZIP excludes this directory. Use the [pinned compiler and Node builds](../docs/sources.md). No npm dependencies are required. The first JSON line from each oracle command gives the SQLite version, source ID and required compile options. A disagreement exits nonzero.

```sh
node harness/oracle.mjs diff
node harness/oracle.mjs changegroup
node harness/oracle.mjs conflict
node harness/oracle.mjs stream
node harness/oracle.mjs fuzz
node harness/oracle.mjs shrink
node harness/oracle.mjs cross
```

The separate `runner/moon.mod` uses `runner/moon.work` to resolve the module at `../..`. The JS bridge compiles a release foreign library once per command, imports it as ESM and calls it with `Uint8Array` values. It never generates a package in the library module. The SQL fixtures use fresh in-memory SQLite databases.

| Command | Default input | What is checked |
| --- | --- | --- |
| `diff` | 3,000 plans | T and P round trips, T projection, reverse SQL where defined, exact database state and exceptional SQLite behavior |
| `changegroup` | 2,000 transaction chains | All nine operation pairs, SQL vs sequential apply vs grouped apply in both formats, T rollback, typed key replacements |
| `conflict` | 330 pairs across 11 scenarios, plus 12 fixed pairs | Conflict and resolution coordinates, both orders and all policies, SQLite replay and T rollback |
| `stream` | 37 fixed packets, 16 faults, 256 large packets and their truncations | Event order, record contents, global offsets and exact diagnostics for arbitrary splits |
| `fuzz` | 10,000 perturbations plus 1,125 prefixes per mode | Canonical idempotence, double inversion, projection size, scan and stream agreement, budget errors |
| `shrink` | A deliberately damaged packet | Delta debugging followed by a deletion-minimality check |
| `apply --sqlite DIR` | 3,000 distinct baseline/log pairs, 68 fixed comparisons and 36 forks | SQLite C apply, callback traces, per-record counts, atomicity, generated deltas and rollback |
| `cross` | 425 commands | Each complete result frame must equal the JS result on wasm and wasm-gc. Use `--native` for a fourth backend. |

Use `--cases N --seed N` on the first five commands to vary the workload. Seed 39 is the default. Each scenario has its own deterministic generator. Both accepted and rejected perturbations count as successful checks when the invariants hold. Ordinary fuzz input never goes through SQLite's C parser.

`conflict` checks the full `analyze_conflicts` report and every successful merge report. Each entry includes the kind, both normalized table and row positions, and the column. Rejected merges must identify the first conflict on the local branch. The fixed pairs cover schema and existence conflicts, baseline contradictions, key replacements and the physical row after a replacement. Four pairs specifically test T old values. All other pairs run in both T and P.

`fuzz` tries every prefix, including the empty and complete packet, for each sample shorter than 256 bytes. The JSON output counts Compatible and Strict separately in `prefixesByMode`. The 2,250 prefix checks are independent of `--cases`.

For example, `node harness/oracle.mjs shrink --hex 54010174001200ff0000 --error InvalidTag` keeps the requested code. Add `--strict` to use strict decoding. The exported `ddmin` takes a synchronous reproducer. A reduction is one-byte deletion-minimal, not necessarily globally shortest.

## Extended run

These runs are independent of the CI seeds. For C replay, set `SQLITE` to the directory described below.

```sh
node harness/oracle.mjs diff --cases 10000 --seed 20261227
node harness/oracle.mjs changegroup --cases 5000 --seed 20261227
node harness/oracle.mjs conflict --cases 1100 --seed 20261227
node harness/oracle.mjs stream --cases 512 --seed 20261227
node harness/oracle.mjs fuzz --cases 50000 --seed 20261227
node harness/oracle.mjs apply --sqlite "$SQLITE" --cases 12000 --seed 20261228
node harness/oracle.mjs cross --native --seed 20261228
```

## Cross-target format

`cross` packs records prefixed by a big-endian u32 byte count. Each record contains an operation count, operation bytes and one shared payload. Multi-packet payloads contain u32-length-prefixed inputs. `moon tool embed --binary` generates the corpus for the isolated replay executable. A single invocation per target returns one base64 line per result. The driver decodes each line and compares bytes before printing a digest for reproducibility. The binary is split into 96 KiB source segments and reassembled before decoding. This keeps generated literals within RC3's source limits. A pre-existing corpus file is never overwritten.

The low nibble selects the operation. Bit 4 selects P even for a zero-byte packet. Commands 0–6 cover codec, compatible and strict diagnostics, groups and three merge policies (275 total). Commands 7–10 cover apply (34), diff (26), schema-aware group or inversion (32) and reconciliation (58). Each new case has its own explicit output assertions in addition to byte equality across targets.

[The frame helper](cross_snapshot.mjs) writes length-prefixed fields. A version and mode precede three sets of five signed big-endian limits. The baseline uses T INSERTs including empty table headers. Per-table metadata contains a rowid flag, collation IDs by physical column and required-column numbers. IDs 0–3 select BINARY, NOCASE, RTRIM and DASHLESS. IDs 4–6 exercise invalid comparators. Filter, conflict and decision scripts use single-byte codes, with 255 to raise. The remaining fields hold the packets. The result keeps table images, log bytes and current rows in binary form, with structured metadata for reports, coordinates, counts and callbacks.

## C reference on Linux

Use GCC and the exact [SQLite 3.53.4 amalgamation](https://www.sqlite.org/2026/sqlite-amalgamation-3530400.zip). Pass the directory containing `sqlite3.c` and `sqlite3.h`. The driver verifies both digests and builds a temporary executable using the Session and pre-update options.

```sh
node harness/native_ref.mjs /path/to/sqlite-amalgamation-3530400
node harness/oracle.mjs cross --native
```

The C reference checks `sqlite3changeset_invert` and `sqlite3changegroup_add` / `sqlite3changegroup_output`. [Intentional policy differences](../docs/compatibility.md) have separate assertions. One long-lived process reads length-prefixed requests and returns one framed response per request. The tests include short reads, 86 T inversions and 28 compositions in each format.

For `sqlite3changeset_apply_v2` the C process uses flags zero and a fresh in-memory database per request. [Generated plans](apply_cases.mjs) record SQL steps independently of the destination schema. Each of BINARY, NOCASE, RTRIM, DASHLESS, numeric keys and INTEGER PRIMARY KEY with NOT NULL gets 500 cases at seed 39, evenly split between T and P. A duplicate baseline/log pair fails the run even if filters, policies or schemas differ. Only the last stratum can generate a NOT NULL failure. It is a single final fault on a fresh key or an untouched row with valid old values, so a deferred retry cannot reorder callbacks or nest inside Replace. No observed result is used to select the input domain.

The trace compares filtering, conflict kinds, operations, current rows, decisions and the resulting status. The adapter records writes with a pre-update hook. Independent accounting checks the counters and complete typed state, including unchanged rows and rollback. [Fixed cases](apply_fixed.mjs) assert both C and library expectations for cases outside direct equivalence. [Fork tests](apply_algebra.mjs) feed generated T and P deltas into C and check exact stored images. [The reducer](apply_shrink.mjs) shrinks tables, changes, columns, values and actions while retaining the same failure. Replay an individual seed with `node harness/oracle.mjs apply --sqlite DIR --cases 3000 --seed 39`.

## Library, mutation and archive gates

```sh
moon fmt --check
moon info --frozen
node harness/api_check.mjs
moon test README.mbt.md --target wasm --frozen --deny-warn
moon coverage clean
moon test --target wasm --enable-coverage --frozen
moon coverage analyze
node harness/coverage_gate.mjs
node harness/run_mutations.mjs
moon doc --frozen
moon package --frozen --list
node harness/package_check.mjs
node --expose-gc harness/mem_bench.mjs
node --expose-gc harness/mem_bench.mjs --suite snapshot
node examples/dual_sync/run.mjs
node examples/inspector/build.mjs
node examples/inspector/test_ui.mjs
```

Coverage is restricted to the library. The gate checks every implementation file (at least 90% each) and the combined count (at least 97%). The 29 mutations (10 original and 19 for replay) run in an isolated copy. The driver restores the original source after every mutation. A kill requires a successful check and a source-located assertion failure in the named test. Build errors, traps and timeouts fail the gate. The API check removes exactly the ten new types and thirteen operations and compares the remaining interface digest with the 0.1.0 baseline.

The archive verifier uses Python's standard library. It rejects unexpected paths, checks each member against the working sources, then tests the extracted module. A new client workspace must check, build, test and run on wasm, wasm-gc and JS. Native is checked by default. Use `node harness/package_check.mjs --native` with a C compiler for the full native run. The verifier removes its scratch directory. Use `--archive path.zip` to verify the actual file being distributed. No credentials, publishing or registry access are needed.

For the offline workbench, use a new output ZIP and a new destination directory after building the page. The script requires the installed core licenses. Run the UI test against the unpacked bytes as well as the working tree.

```sh
python3 -I -B harness/inspector_archive.py inspector.zip --unpack offline
python3 -I -B harness/inspector_archive.py inspector.zip --check
node examples/inspector/test_ui.mjs offline
```

The UI tests reject inline style, stale file reads and stale download links. They use real SQLite to replay downloaded bytes. The separate dual sync example creates temporary SQLite files, tests a failed second commit, checks retry against actual file contents and exercises zero-byte T and P calls.

[Benchmark details](../docs/benchmarks.md) describe timed work, input construction, warm-up, retained objects and units.
