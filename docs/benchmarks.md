# Measurements for 0.1.0

Measured on 2026-12-27 (UTC+8) on an Intel Core Ultra 5 225H. MoonBit 1.0 RC3 (`59b6157b9`), release builds. The Wasm, Wasm GC and JS runs used Windows x64. Native used GCC 15.2.0 in openKylin under WSL on the same computer. The JS runtime was Node 24.22.1. Targets ran sequentially. These are local observations, with different runtime and OS costs, not portable performance thresholds.

## Time per operation

Each entry is the mean ± standard deviation reported by `moon bench` over ten batches. The runner calibrates the number of iterations per batch. Read the units in each cell. One operation processes the whole dataset, not one row.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 405.84 µs ± 36.03 µs | 148.93 µs ± 13.45 µs | 283.56 µs ± 7.47 µs | 258.51 µs ± 9.20 µs |
| Summarize T | 395.21 µs ± 14.08 µs | 110.02 µs ± 3.07 µs | 270.02 µs ± 25.53 µs | 158.25 µs ± 3.95 µs |
| Stream T, 4 KiB | 452.04 µs ± 32.37 µs | 148.06 µs ± 6.61 µs | 337.93 µs ± 11.96 µs | 291.32 µs ± 3.23 µs |
| Encode T | 82.46 µs ± 2.66 µs | 72.92 µs ± 3.28 µs | 296.97 µs ± 33.05 µs | 47.30 µs ± 791.49 ns |
| Invert T | 205.52 µs ± 7.80 µs | 60.05 µs ± 3.33 µs | 99.00 µs ± 4.72 µs | 143.30 µs ± 4.34 µs |
| Project T to P | 138.04 µs ± 4.35 µs | 52.61 µs ± 1.84 µs | 77.96 µs ± 5.16 µs | 92.00 µs ± 1.55 µs |
| Summarize P DELETE, C = 8 | 206.10 µs ± 8.13 µs | 69.61 µs ± 4.70 µs | 154.91 µs ± 11.93 µs | 82.72 µs ± 1.12 µs |
| Summarize P DELETE, C = 128 | 205.74 µs ± 8.21 µs | 69.57 µs ± 7.14 µs | 156.78 µs ± 8.98 µs | 82.06 µs ± 1.28 µs |
| Summarize P DELETE, C = 2,000 | 225.53 µs ± 9.93 µs | 73.05 µs ± 4.33 µs | 164.62 µs ± 18.83 µs | 83.62 µs ± 1.16 µs |
| Compose with inverse | 1.29 ms ± 76.96 µs | 546.49 µs ± 56.43 µs | 1.24 ms ± 42.62 µs | 866.20 µs ± 22.50 µs |
| Analyze disjoint updates | 1.52 ms ± 24.61 µs | 608.35 µs ± 58.24 µs | 1.20 ms ± 64.37 µs | 957.77 µs ± 8.33 µs |
| Merge disjoint updates | 1.70 ms ± 36.20 µs | 528.70 µs ± 48.02 µs | 1.13 ms ± 29.68 µs | 1.28 ms ± 26.13 µs |

[Benchmark input and closures](../codec_bench_test.mbt) are separate from the verifier. There are no queries, file reads or fixture construction in the timed closures.

- The changeset (T) contains 1,000 updates to `t`, each with an integer key, TEXT changing from `draft` to `ready`, and a third column omitted. The encoded input has 28,007 bytes. The stream test counts events and discards each array after a 4,096-byte push.
- The patchset (P) has 1,000 deletes, each storing two integer keys in table order. Only the header grows with column count C. The three inputs have 20,012, 20,133 and 22,005 bytes. Per-row work depends on the number of keys. These timings are too close to attribute small differences to width alone.
- Composition adds the changeset and its inverse to a new group and reads the counters. Branch tests compare the same 1,000 keys. The second branch writes an eight-byte BLOB in the third column. Neither branch test includes encoding, SQLite apply or database I/O.

From the checkout, repeat each command with `wasm`, `wasm-gc`, `js` or `native`. Native requires a working C compiler. The first command is the short CI sample.

```sh
moon bench codec_bench_test.mbt -i 0-3 --target wasm --release --frozen --deny-warn
moon bench --target wasm --release --frozen --deny-warn --no-parallelize
```

## Live results on the JS heap

Run `node --expose-gc harness/mem_bench.mjs`. [The probe](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/mem_bench.mjs) compiles one JS artifact, starts a fresh Node process per operation, warms it up, then takes the median of seven measurements. The default data is a synthetic 14,200,007-byte T packet with 200,000 INSERTs. Each has an integer key, 32 bytes of TEXT and 24 bytes of BLOB. The input is already live before each measurement.

| Result held after GC | Extra heapUsed, bytes | Extra arrayBuffers, bytes | Elapsed, ms | Input MiB/s |
| --- | ---: | ---: | ---: | ---: |
| Decoded batch | 90,118,488 | 0 | 86.284 | 156.95 |
| Summary for one group | 10,656 | 0 | 47.329 | 286.13 |
| Finished decoder, 4 KiB chunks | 23,912 | 0 | 78.342 | 172.86 |

The timer excludes the explicit GC passes. Each process checks the retained row count after collection. Stream events are consumed immediately. Keeping events or a borrowed payload changes the result. This measures **retention**, not peak allocation, RSS or the cost of storing the input itself. Small deltas include GC and JIT noise and can be negative. The probe prints every sample. For other workloads, use `--rows N --chunk N --rounds N`.
