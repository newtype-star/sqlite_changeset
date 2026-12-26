# Measurements for 0.1.0

Measured on 2026-12-27 (UTC+8) on an Intel Core Ultra 5 225H. MoonBit 1.0 RC3 (`59b6157b9`), release builds. The Wasm, Wasm GC and JS runs used Windows x64. Native used GCC 15.2.0 in openKylin under WSL on the same computer. The JS runtime was Node 24.22.1. Targets ran sequentially. These are local observations, with different runtime and OS costs, not portable performance thresholds.

## Time per operation

Each entry is the mean ± standard deviation reported by `moon bench` over ten batches. The runner calibrates the number of iterations per batch. Read the units in each cell. One operation processes the whole dataset, not one row.

| Operation | wasm | wasm-gc | js | native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 416.48 µs ± 33.86 µs | 151.23 µs ± 14.44 µs | 335.33 µs ± 52.41 µs | 262.78 µs ± 10.77 µs |
| Summarize T | 339.02 µs ± 7.91 µs | 109.99 µs ± 6.73 µs | 271.71 µs ± 32.85 µs | 159.25 µs ± 3.68 µs |
| Stream T, 4 KiB | 442.04 µs ± 26.88 µs | 192.66 µs ± 21.54 µs | 344.58 µs ± 15.29 µs | 294.23 µs ± 9.70 µs |
| Encode T | 84.31 µs ± 2.35 µs | 79.86 µs ± 3.53 µs | 364.22 µs ± 33.48 µs | 51.48 µs ± 4.12 µs |
| Invert T | 209.06 µs ± 9.15 µs | 65.74 µs ± 4.16 µs | 103.96 µs ± 8.62 µs | 157.87 µs ± 7.22 µs |
| Project T to P | 140.12 µs ± 2.52 µs | 53.58 µs ± 2.82 µs | 83.41 µs ± 5.33 µs | 97.82 µs ± 1.77 µs |
| Summarize P DELETE, C = 8 | 244.77 µs ± 25.91 µs | 67.55 µs ± 10.99 µs | 167.87 µs ± 12.78 µs | 115.76 µs ± 33.58 µs |
| Summarize P DELETE, C = 128 | 228.94 µs ± 16.72 µs | 68.61 µs ± 10.03 µs | 173.32 µs ± 8.67 µs | 113.05 µs ± 38.73 µs |
| Summarize P DELETE, C = 2,000 | 207.80 µs ± 8.53 µs | 57.01 µs ± 5.28 µs | 169.60 µs ± 12.15 µs | 88.65 µs ± 2.27 µs |
| Compose with inverse | 1.46 ms ± 107.97 µs | 580.36 µs ± 46.18 µs | 1.27 ms ± 62.05 µs | 895.58 µs ± 36.98 µs |
| Analyze disjoint updates | 1.99 ms ± 237.01 µs | 785.61 µs ± 56.15 µs | 1.42 ms ± 161.84 µs | 1.38 ms ± 166.82 µs |
| Merge disjoint updates | 2.13 ms ± 198.69 µs | 637.45 µs ± 93.95 µs | 1.42 ms ± 93.23 µs | 1.40 ms ± 66.50 µs |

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

Run `node --expose-gc harness/mem_bench.mjs`. [The probe](../harness/mem_bench.mjs) compiles one JS artifact, starts a fresh Node process per operation, warms it up, then takes the median of seven measurements. The default data is a synthetic 14,200,007-byte T packet with 200,000 INSERTs. Each has an integer key, 32 bytes of TEXT and 24 bytes of BLOB. The input is already live before each measurement.

| Result held after GC | Extra heapUsed, bytes | Extra arrayBuffers, bytes | Elapsed, ms | Input MiB/s |
| --- | ---: | ---: | ---: | ---: |
| Decoded batch | 90,120,800 | 0 | 82.517 | 164.11 |
| Summary for one group | 11,048 | 0 | 52.100 | 259.93 |
| Finished decoder, 4 KiB chunks | 17,496 | 0 | 67.677 | 200.10 |

The timer excludes the explicit GC passes. Each process checks the retained row count after collection. Stream events are consumed immediately. Keeping events or a borrowed payload changes the result. This measures **retention**, not peak allocation, RSS or the cost of storing the input itself. Small deltas include GC and JIT noise and can be negative. The probe prints every sample. For other workloads, use `--rows N --chunk N --rounds N`.
