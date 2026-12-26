# Measurements for 0.1.0

Measured on 2026-12-27 (UTC+8) on an Intel Core Ultra 5 225H. MoonBit 1.0 RC3 (`59b6157b9`), release builds. The Wasm, Wasm GC and JS runs used Windows x64. Native used GCC 15.2.0 in openKylin under WSL on the same computer. The JS runtime was Node 24.22.1. Targets ran sequentially. These are local observations, with different runtime and OS costs, not portable performance thresholds.

## Time per operation

Each entry is the mean ± standard deviation reported by `moon bench` over ten batches. The runner calibrates the number of iterations per batch. Read the units in each cell. One operation processes the whole dataset, not one row.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 393.35 µs ± 20.42 µs | 147.46 µs ± 9.19 µs | 277.83 µs ± 10.49 µs | 257.96 µs ± 6.45 µs |
| Summarize T | 421.18 µs ± 27.26 µs | 155.07 µs ± 20.87 µs | 236.42 µs ± 15.63 µs | 156.29 µs ± 2.84 µs |
| Stream T, 4 KiB | 431.10 µs ± 8.45 µs | 172.35 µs ± 16.94 µs | 341.01 µs ± 15.32 µs | 292.83 µs ± 3.34 µs |
| Encode T | 86.63 µs ± 1.91 µs | 75.24 µs ± 4.12 µs | 296.93 µs ± 12.51 µs | 50.58 µs ± 797.47 ns |
| Invert T | 203.51 µs ± 4.47 µs | 59.74 µs ± 3.36 µs | 89.29 µs ± 4.43 µs | 143.98 µs ± 3.19 µs |
| Project T to P | 138.05 µs ± 4.98 µs | 55.33 µs ± 1.94 µs | 76.93 µs ± 2.98 µs | 92.03 µs ± 1.83 µs |
| Summarize P DELETE, C = 8 | 203.68 µs ± 3.79 µs | 58.96 µs ± 5.12 µs | 157.01 µs ± 4.25 µs | 83.24 µs ± 812.36 ns |
| Summarize P DELETE, C = 128 | 208.10 µs ± 15.27 µs | 54.00 µs ± 1.78 µs | 154.42 µs ± 11.80 µs | 83.23 µs ± 992.19 ns |
| Summarize P DELETE, C = 2,000 | 204.07 µs ± 4.67 µs | 56.63 µs ± 2.00 µs | 159.22 µs ± 7.77 µs | 83.70 µs ± 1.11 µs |
| Compose with inverse | 1.24 ms ± 28.15 µs | 504.95 µs ± 26.26 µs | 1.12 ms ± 44.07 µs | 825.77 µs ± 10.60 µs |
| Analyze disjoint updates | 1.50 ms ± 23.48 µs | 581.47 µs ± 54.06 µs | 1.14 ms ± 54.61 µs | 986.54 µs ± 13.06 µs |
| Merge disjoint updates | 1.70 ms ± 20.13 µs | 533.11 µs ± 40.25 µs | 1.14 ms ± 57.32 µs | 1.27 ms ± 13.69 µs |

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
| Decoded batch | 90,118,488 | 0 | 91.387 | 148.18 |
| Summary for one group | 12,072 | 0 | 60.823 | 222.65 |
| Finished decoder, 4 KiB chunks | 17,264 | 0 | 74.158 | 182.61 |

The timer excludes the explicit GC passes. Each process checks the retained row count after collection. Stream events are consumed immediately. Keeping events or a borrowed payload changes the result. This measures **retention**, not peak allocation, RSS or the cost of storing the input itself. Small deltas include GC and JIT noise and can be negative. The probe prints every sample. For other workloads, use `--rows N --chunk N --rounds N`.
