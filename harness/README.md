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
| `cross` | 275 commands | Each complete result frame must equal the JS result on wasm and wasm-gc. Use `--native` for a fourth backend. |

Use `--cases N --seed N` on the first five commands to vary the workload. Seed 39 is the default. Each scenario has its own deterministic generator. Both accepted and rejected perturbations count as successful checks when the invariants hold. Ordinary fuzz input never goes through SQLite's C parser.

`conflict` checks the full `analyze_conflicts` report and every successful merge report. Each entry includes the kind, both normalized table and row positions, and the column. Rejected merges must identify the first conflict on the local branch. The fixed pairs cover schema and existence conflicts, baseline contradictions, key replacements and the physical row after a replacement. Four pairs specifically test T old values. All other pairs run in both T and P.

`fuzz` tries every prefix, including the empty and complete packet, for each sample shorter than 256 bytes. The JSON output counts Compatible and Strict separately in `prefixesByMode`. The 2,250 prefix checks are independent of `--cases`.

For example, `node harness/oracle.mjs shrink --hex 54010174001200ff0000 --error InvalidTag` keeps the requested code. Add `--strict` to use strict decoding. The exported `ddmin` takes a synchronous reproducer. A reduction is one-byte deletion-minimal, not necessarily globally shortest.

## Extended run

This second seed is independent of the CI sample. The counts below are the ones measured in the [README](../README.md#verification).

```sh
node harness/oracle.mjs diff --cases 10000 --seed 20261227
node harness/oracle.mjs changegroup --cases 5000 --seed 20261227
node harness/oracle.mjs conflict --cases 1100 --seed 20261227
node harness/oracle.mjs stream --cases 512 --seed 20261227
node harness/oracle.mjs fuzz --cases 50000 --seed 20261227
```

## Cross-target format

`cross` packs records prefixed by a big-endian u32 byte count. Each record contains an operation count, operation bytes and one shared payload. Multi-packet payloads contain u32-length-prefixed inputs. `moon tool embed --binary` generates the corpus for the isolated replay executable. A single invocation per target returns one base64 line per result. The driver decodes each line and compares bytes before printing a digest for reproducibility. A pre-existing corpus file is never overwritten.

## C reference on Linux

Use GCC and the exact [SQLite 3.53.4 amalgamation](https://www.sqlite.org/2026/sqlite-amalgamation-3530400.zip). Pass the directory containing `sqlite3.c` and `sqlite3.h`. The driver verifies both digests and builds a temporary executable using the Session and pre-update options.

```sh
node harness/native_ref.mjs /path/to/sqlite-amalgamation-3530400
node harness/oracle.mjs cross --native
```

The C reference checks `sqlite3changeset_invert` and `sqlite3changegroup_add` / `sqlite3changegroup_output`. [Intentional policy differences](../docs/compatibility.md) have separate assertions. A second SQL recording is not a substitute for calling the C inverter.

## Library, mutation and archive gates

```sh
moon fmt --check
moon info --frozen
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
```

Coverage is restricted to the library. The gate checks every implementation file (at least 90% each) and the combined count (at least 97%). The ten mutations run in an isolated copy. The driver restores the original source after every mutation. A kill requires a successful check and a failing named test in a completed test run.

The archive verifier uses Python's standard library. It rejects unexpected paths, checks each member against the working sources, then tests the extracted module. A new client workspace must check, build, test and run on wasm, wasm-gc and JS. Native is checked by default. Use `node harness/package_check.mjs --native` with a C compiler for the full native run. The verifier removes its scratch directory. No credentials, publishing or registry access are needed.

[Benchmark details](../docs/benchmarks.md) describe timed work, input construction, warm-up, retained objects and units.
