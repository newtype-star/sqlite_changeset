# Measurements for 0.1.0

Measured on 2026-12-27 (UTC+8) on an Intel Core Ultra 5 225H. MoonBit 1.0 RC3 (`59b6157b9`), release builds. The Wasm, Wasm GC and JS runs used Windows x64. Native used GCC 15.2.0 in openKylin under WSL on the same computer. The JS runtime was Node 24.22.1. Targets ran sequentially. These are local observations, with different runtime and OS costs, not portable performance thresholds.

## Time per operation

Each entry is the mean ± standard deviation reported by `moon bench` over ten batches. The runner calibrates the number of iterations per batch. Read the units in each cell. One operation processes the whole dataset, not one row.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 510.85 µs ± 30.28 µs | 181.18 µs ± 18.05 µs | 318.88 µs ± 23.92 µs | 289.29 µs ± 19.91 µs |
| Summarize T | 471.10 µs ± 52.92 µs | 145.34 µs ± 18.30 µs | 307.83 µs ± 32.70 µs | 171.04 µs ± 9.83 µs |
| Stream T, 4 KiB | 520.34 µs ± 37.17 µs | 217.20 µs ± 17.69 µs | 410.71 µs ± 31.90 µs | 311.45 µs ± 5.13 µs |
| Encode T | 100.79 µs ± 8.72 µs | 81.11 µs ± 3.85 µs | 362.06 µs ± 33.66 µs | 68.22 µs ± 19.22 µs |
| Invert T | 272.97 µs ± 19.28 µs | 67.60 µs ± 2.47 µs | 110.91 µs ± 8.80 µs | 144.71 µs ± 1.88 µs |
| Project T to P | 149.81 µs ± 5.88 µs | 67.90 µs ± 16.32 µs | 107.21 µs ± 9.57 µs | 99.73 µs ± 3.90 µs |
| Summarize P DELETE, C = 8 | 247.94 µs ± 20.22 µs | 66.79 µs ± 7.59 µs | 240.54 µs ± 69.74 µs | 85.88 µs ± 2.10 µs |
| Summarize P DELETE, C = 128 | 250.61 µs ± 23.14 µs | 66.59 µs ± 5.04 µs | 182.29 µs ± 24.67 µs | 84.48 µs ± 1.29 µs |
| Summarize P DELETE, C = 2,000 | 233.05 µs ± 16.53 µs | 81.11 µs ± 10.31 µs | 216.13 µs ± 36.40 µs | 85.98 µs ± 1.49 µs |
| Compose with inverse | 1.67 ms ± 199.39 µs | 694.61 µs ± 55.71 µs | 1.30 ms ± 142.83 µs | 867.48 µs ± 66.46 µs |
| Analyze disjoint updates | 1.84 ms ± 109.87 µs | 625.73 µs ± 72.33 µs | 1.39 ms ± 114.75 µs | 999.15 µs ± 18.17 µs |
| Merge disjoint updates | 2.17 ms ± 105.51 µs | 659.80 µs ± 49.11 µs | 1.38 ms ± 87.59 µs | 1.33 ms ± 103.11 µs |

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
| Decoded batch | 90,118,488 | 0 | 103.947 | 130.28 |
| Summary for one group | 11,048 | 0 | 83.378 | 162.42 |
| Finished decoder, 4 KiB chunks | 23,984 | 0 | 92.333 | 146.67 |

The timer excludes the explicit GC passes. Each process checks the retained row count after collection. Stream events are consumed immediately. Keeping events or a borrowed payload changes the result. This measures **retention**, not peak allocation, RSS or the cost of storing the input itself. Small deltas include GC and JIT noise and can be negative. The probe prints every sample. For other workloads, use `--rows N --chunk N --rounds N`.
