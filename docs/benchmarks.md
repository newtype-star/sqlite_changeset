# Measurements for 0.2.0

Measured on 2026-12-28 (UTC+8) with MoonBit 1.0 RC3 (`59b6157b9`) in release mode on an Intel Core Ultra 5 225H. The Wasm, Wasm GC and JS runs used Windows x64. Native used GCC 15.2.0 on openKylin under WSL on the same machine. Node was 24.22.1. Targets ran sequentially. These local measurements include different runtime and OS costs. They are unsuitable as portable speed thresholds.

## Snapshot latency

Each cell gives the mean ± standard deviation of **one whole operation** over ten calibrated batches. At 100,000 rows, native diff of a descendant with ten edits took 6.43 µs. Comparing two independently built but equal images took 6.80 ms. Sharing unchanged tree paths explains why the two workloads differ. A custom key comparator adds a full ordering audit even for sparse writes.

| Rows | Operation | Units | Wasm | Wasm GC | JS | Native |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | build | 1,000 | 191.78 ± 17.84 µs | 71.57 ± 4.05 µs | 185.10 ± 14.00 µs | 126.44 ± 2.64 µs |
| 1,000 | apply-sparse | 10 | 8.68 ± 1.34 µs | 3.36 ± 0.09 µs | 6.40 ± 0.28 µs | 5.79 ± 0.13 µs |
| 1,000 | apply-dense | 1,000 | 982.86 ± 51.18 µs | 374.90 ± 7.95 µs | 666.33 ± 27.81 µs | 707.68 ± 87.11 µs |
| 1,000 | rollback | 1,000 | 918.09 ± 16.81 µs | 376.76 ± 13.34 µs | 682.68 ± 23.68 µs | 572.43 ± 7.34 µs |
| 1,000 | diff-equal | 1,000 | 64.41 ± 3.19 µs | 28.13 ± 1.79 µs | 72.76 ± 2.41 µs | 29.52 ± 0.54 µs |
| 1,000 | diff-sparse | 10 | 7.37 ± 0.24 µs | 2.10 ± 0.05 µs | 6.05 ± 0.38 µs | 3.89 ± 0.07 µs |
| 1,000 | diff-replace | 1,000 | 325.24 ± 9.97 µs | 79.31 ± 4.57 µs | 231.29 ± 6.06 µs | 206.05 ± 5.82 µs |
| 1,000 | custom | 10 | 391.22 ± 6.06 µs | 330.80 ± 7.50 µs | 243.28 ± 3.79 µs | 222.47 ± 63.87 µs |
| 1,000 | reconcile | 10 | 46.28 ± 2.50 µs | 17.03 ± 0.65 µs | 38.02 ± 0.66 µs | 32.34 ± 2.95 µs |
| 10,000 | build | 10,000 | 1.90 ± 0.13 ms | 942.47 ± 26.68 µs | 2.28 ± 0.07 ms | 1.93 ± 0.35 ms |
| 10,000 | apply-sparse | 10 | 9.48 ± 0.26 µs | 4.02 ± 0.12 µs | 7.40 ± 0.43 µs | 11.63 ± 3.62 µs |
| 10,000 | apply-dense | 10,000 | 11.90 ± 0.41 ms | 5.30 ± 0.09 ms | 9.76 ± 0.45 ms | 7.64 ± 0.22 ms |
| 10,000 | rollback | 10,000 | 11.98 ± 0.61 ms | 4.98 ± 0.09 ms | 9.09 ± 0.24 ms | 6.79 ± 0.11 ms |
| 10,000 | diff-equal | 10,000 | 578.66 ± 11.06 µs | 289.26 ± 6.35 µs | 628.73 ± 20.04 µs | 328.62 ± 7.43 µs |
| 10,000 | diff-sparse | 10 | 8.73 ± 0.43 µs | 3.17 ± 0.07 µs | 8.07 ± 0.60 µs | 5.19 ± 0.19 µs |
| 10,000 | diff-replace | 10,000 | 3.36 ± 0.14 ms | 1.19 ± 0.10 ms | 3.62 ± 0.21 ms | 2.25 ± 0.09 ms |
| 10,000 | custom | 10 | 4.31 ± 0.15 ms | 3.78 ± 0.14 ms | 2.77 ± 0.09 ms | 1.55 ± 0.06 ms |
| 10,000 | reconcile | 100 | 503.33 ± 20.96 µs | 210.53 ± 3.80 µs | 470.42 ± 9.47 µs | 389.08 ± 10.85 µs |
| 100,000 | build | 100,000 | 19.31 ± 0.30 ms | 15.28 ± 1.27 ms | 28.70 ± 2.61 ms | 17.17 ± 0.71 ms |
| 100,000 | apply-sparse | 10 | 10.78 ± 0.19 µs | 4.40 ± 0.09 µs | 8.50 ± 0.47 µs | 12.77 ± 0.65 µs |
| 100,000 | apply-dense | 100,000 | 170.54 ± 18.31 ms | 77.78 ± 13.57 ms | 113.57 ± 6.25 ms | 136.77 ± 16.98 ms |
| 100,000 | rollback | 100,000 | 128.65 ± 2.74 ms | 77.36 ± 13.67 ms | 115.81 ± 11.20 ms | 92.30 ± 0.86 ms |
| 100,000 | diff-equal | 100,000 | 6.68 ± 0.16 ms | 4.71 ± 0.23 ms | 8.41 ± 0.23 ms | 6.80 ± 0.27 ms |
| 100,000 | diff-sparse | 10 | 10.61 ± 0.49 µs | 4.09 ± 0.08 µs | 10.77 ± 0.15 µs | 6.43 ± 0.10 µs |
| 100,000 | diff-replace | 100,000 | 38.59 ± 1.30 ms | 26.81 ± 11.85 ms | 52.41 ± 5.62 ms | 35.48 ± 1.21 ms |
| 100,000 | custom | 10 | 58.35 ± 6.10 ms | 43.47 ± 1.16 ms | 33.53 ± 0.94 ms | 19.86 ± 0.25 ms |
| 100,000 | reconcile | 1,000 | 10.20 ± 0.88 ms | 4.45 ± 0.13 ms | 11.35 ± 0.88 ms | 13.43 ± 0.65 ms |

[Input generation and closures](../snapshot_bench_test.mbt) run with N rows, three columns, max_rows N, max_cells 6N, max_bytes 64N + 64 and at most two table groups. Each input row has an integer key, the text `draft` and an integer value. The source arrays and logs are prepared before timing. Each result is kept alive. The timer includes the following work.

- **build** detaches the input, checks it, orders it and builds the persistent index. The integer keys arrive in order.
- **apply-sparse** updates ten evenly spaced rows. **apply-dense** updates all N. **rollback** encounters a stale old value on the last of N writes and verifies that the call aborted there.
- **diff-equal** compares independent images. **diff-sparse** compares a parent with its ten-write descendant. **diff-replace** compares independent INTEGER and REAL keys, producing N DELETE/INSERT pairs.
- **custom** replays ten differently cased TEXT locators with a callback delegating to ASCII NOCASE. A separate untimed pass counts comparisons for build, sparse apply and sparse diff. The counts were identical on all four targets.
- **reconcile** strictly replays two branches that disagree on 1% of rows. It alternates Local and Remote decisions and retains the report, both states, both net logs, the preview and the final packet.

| Rows | Custom calls to build | To apply | To diff |
| ---: | ---: | ---: | ---: |
| 1,000 | 33,592 | 17,326 | 34,192 |
| 10,000 | 338,224 | 170,434 | 340,288 |
| 100,000 | 3,385,428 | 1,700,526 | 3,400,320 |

### Throughput

Units per second use the displayed benchmark means before formatting this page. A unit is an input row for build, an attempted write for apply, rollback and custom, a logical row for independent diffs, a changed key for sparse diff or one conflict for reconcile. Different operations have different units.

| Rows | Operation | Wasm | Wasm GC | JS | Native |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1,000 | build | 5,214,308 | 13,972,335 | 5,402,485 | 7,908,890 |
| 1,000 | apply-sparse | 1,152,074 | 2,976,190 | 1,562,500 | 1,727,116 |
| 1,000 | apply-dense | 1,017,439 | 2,667,378 | 1,500,758 | 1,413,068 |
| 1,000 | rollback | 1,089,218 | 2,654,210 | 1,464,815 | 1,746,938 |
| 1,000 | diff-equal | 15,525,540 | 35,549,236 | 13,743,815 | 33,875,339 |
| 1,000 | diff-sparse | 1,356,852 | 4,761,905 | 1,652,893 | 2,570,694 |
| 1,000 | diff-replace | 3,074,653 | 12,608,750 | 4,323,576 | 4,853,191 |
| 1,000 | custom | 25,561 | 30,230 | 41,105 | 44,950 |
| 1,000 | reconcile | 216,076 | 587,199 | 263,019 | 309,215 |
| 10,000 | build | 5,263,158 | 10,610,417 | 4,385,965 | 5,181,347 |
| 10,000 | apply-sparse | 1,054,852 | 2,487,562 | 1,351,351 | 859,845 |
| 10,000 | apply-dense | 840,336 | 1,886,792 | 1,024,590 | 1,308,901 |
| 10,000 | rollback | 834,725 | 2,008,032 | 1,100,110 | 1,472,754 |
| 10,000 | diff-equal | 17,281,305 | 34,570,974 | 15,905,078 | 30,430,284 |
| 10,000 | diff-sparse | 1,145,475 | 3,154,574 | 1,239,157 | 1,926,782 |
| 10,000 | diff-replace | 2,976,190 | 8,403,361 | 2,762,431 | 4,444,444 |
| 10,000 | custom | 2,320 | 2,646 | 3,610 | 6,452 |
| 10,000 | reconcile | 198,677 | 474,992 | 212,576 | 257,017 |
| 100,000 | build | 5,178,664 | 6,544,503 | 3,484,321 | 5,824,112 |
| 100,000 | apply-sparse | 927,644 | 2,272,727 | 1,176,471 | 783,085 |
| 100,000 | apply-dense | 586,373 | 1,285,678 | 880,514 | 731,154 |
| 100,000 | rollback | 777,303 | 1,292,658 | 863,483 | 1,083,424 |
| 100,000 | diff-equal | 14,970,060 | 21,231,423 | 11,890,606 | 14,705,882 |
| 100,000 | diff-sparse | 942,507 | 2,444,988 | 928,505 | 1,555,210 |
| 100,000 | diff-replace | 2,591,345 | 3,729,952 | 1,908,033 | 2,818,489 |
| 100,000 | custom | 171 | 230 | 298 | 504 |
| 100,000 | reconcile | 98,039 | 224,719 | 88,106 | 74,460 |

## Original workloads

Times below use **µs** throughout. Each cell is the current mean ± standard deviation followed by the 0.1.0 mean in parentheses. The two runs were on different days. Small variations do not establish a regression or a speedup.

| Operation | Wasm | Wasm GC | JS | Native |
| --- | ---: | ---: | ---: | ---: |
| Decode T | 385.05 ± 5.71 (393.35) | 132.22 ± 4.41 (147.46) | 232.99 ± 10.00 (277.83) | 257.77 ± 8.57 (257.96) |
| Summarize T | 358.40 ± 7.06 (421.18) | 114.28 ± 3.84 (155.07) | 239.82 ± 10.72 (236.42) | 154.81 ± 1.41 (156.29) |
| Stream T, 4 KiB | 428.67 ± 6.84 (431.10) | 149.48 ± 3.65 (172.35) | 327.92 ± 6.90 (341.01) | 287.05 ± 2.53 (292.83) |
| Encode T | 87.55 ± 4.24 (86.63) | 70.81 ± 2.97 (75.24) | 270.37 ± 10.90 (296.93) | 50.84 ± 0.68 (50.58) |
| Invert T | 204.92 ± 2.25 (203.51) | 59.47 ± 3.25 (59.74) | 92.09 ± 5.01 (89.29) | 144.04 ± 2.17 (143.98) |
| Project T to P | 134.43 ± 2.37 (138.05) | 49.37 ± 1.86 (55.33) | 77.22 ± 2.92 (76.93) | 95.55 ± 3.08 (92.03) |
| Summarize P DELETE, C = 8 | 214.96 ± 9.91 (203.68) | 55.38 ± 0.89 (58.96) | 150.77 ± 8.68 (157.01) | 83.16 ± 1.03 (83.24) |
| Summarize P DELETE, C = 128 | 199.01 ± 3.49 (208.10) | 56.58 ± 1.87 (54.00) | 155.18 ± 7.88 (154.42) | 82.88 ± 0.92 (83.23) |
| Summarize P DELETE, C = 2,000 | 210.14 ± 3.45 (204.07) | 58.26 ± 2.50 (56.63) | 173.11 ± 14.88 (159.22) | 86.12 ± 1.13 (83.70) |
| Compose with inverse | 1,230.00 ± 16.44 (1,240.00) | 520.30 ± 34.72 (504.95) | 1,170.00 ± 58.30 (1,120.00) | 853.17 ± 9.35 (825.77) |
| Analyze disjoint updates | 1,630.00 ± 56.54 (1,500.00) | 500.92 ± 27.74 (581.47) | 1,120.00 ± 45.64 (1,140.00) | 991.93 ± 9.90 (986.54) |
| Merge disjoint updates | 1,740.00 ± 28.33 (1,700.00) | 503.55 ± 19.69 (533.11) | 1,080.00 ± 14.62 (1,140.00) | 1,300.00 ± 27.66 (1,270.00) |

[Benchmark input and closures](../codec_bench_test.mbt) are separate from the verifier. There are no queries, file reads or fixture construction in the timed closures.

- The changeset (T) contains 1,000 updates to `t`, each with an integer key, TEXT changing from `draft` to `ready`, and a third column omitted. The encoded input has 28,007 bytes. The stream test counts events and discards each array after a 4,096-byte push.
- The patchset (P) has 1,000 deletes, each storing two integer keys in table order. Only the header grows with column count C. The three inputs have 20,012, 20,133 and 22,005 bytes. Per-row work depends on the number of keys. These timings are too close to attribute small differences to width alone.
- Composition adds the changeset and its inverse to a new group and reads the counters. Branch tests compare the same 1,000 keys. The second branch writes an eight-byte BLOB in the third column. Neither branch test includes encoding, SQLite apply or database I/O.

## Retained results on the JS heap

The Node probe compiles a 928,486-byte JS runner, starts a fresh process per workload and size, warms it up and takes seven samples. Two explicit GC passes bracket each measurement. The times exclude those GC passes. Each result is checked after collection. The source input or prepared snapshot is already live. The two delta columns are median retained bytes. RSS is median whole-process resident memory. Peak is the process high-water mark including setup and warm-up. Small deltas can be noisy or negative. Neither live heap nor RSS is a count of temporary allocations.

| Rows | Operation | Δ heapUsed (B) | Δ arrayBuffers (B) | RSS (MiB) | Peak (MiB) | Time (ms) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | build | 225,336 | 0 | 64.2 | 67.7 | 1.918 |
| 1,000 | apply-sparse | 11,208 | 0 | 61.4 | 61.8 | 0.207 |
| 1,000 | apply-dense | 221,960 | 0 | 68.3 | 70.3 | 5.178 |
| 1,000 | rollback | 8,504 | 0 | 67.6 | 69.3 | 5.132 |
| 1,000 | diff-equal | 4,424 | 0 | 63.5 | 67.7 | 0.647 |
| 1,000 | diff-sparse | 6,736 | 0 | 61.1 | 63.9 | 0.155 |
| 1,000 | diff-replace | 396,480 | 0 | 67.8 | 71.0 | 1.787 |
| 1,000 | custom | 18,480 | 0 | 66.2 | 67.6 | 1.422 |
| 1,000 | reconcile | 33,224 | 0 | 61.6 | 64.0 | 0.666 |
| 10,000 | build | 2,130,000 | 0 | 82.9 | 85.4 | 7.750 |
| 10,000 | apply-sparse | 9,000 | 0 | 72.4 | 76.8 | 0.251 |
| 10,000 | apply-dense | 2,115,104 | 0 | 135.8 | 148.8 | 24.981 |
| 10,000 | rollback | 20,024 | 0 | 133.6 | 146.2 | 22.807 |
| 10,000 | diff-equal | 9,168 | 0 | 82.2 | 87.2 | 2.572 |
| 10,000 | diff-sparse | 6,304 | 0 | 72.6 | 76.8 | 0.180 |
| 10,000 | diff-replace | 3,973,296 | 0 | 104.7 | 106.3 | 8.365 |
| 10,000 | custom | 55,048 | 0 | 90.5 | 91.7 | 6.951 |
| 10,000 | reconcile | 252,800 | 0 | 74.1 | 79.4 | 4.101 |
| 100,000 | build | 20,809,576 | 0 | 223.2 | 228.1 | 36.827 |
| 100,000 | apply-sparse | 14,352 | 0 | 160.1 | 163.6 | 0.312 |
| 100,000 | apply-dense | 20,815,472 | 0 | 312.9 | 315.4 | 135.017 |
| 100,000 | rollback | 4,088 | 0 | 312.4 | 314.7 | 143.890 |
| 100,000 | diff-equal | 2,872 | 0 | 261.4 | 268.9 | 11.345 |
| 100,000 | diff-sparse | 6,768 | 0 | 161.5 | 164.8 | 0.273 |
| 100,000 | diff-replace | 38,930,424 | 0 | 291.1 | 294.5 | 61.993 |
| 100,000 | custom | 14,344 | 0 | 273.1 | 278.3 | 33.921 |
| 100,000 | reconcile | 2,391,544 | 0 | 163.7 | 167.6 | 34.180 |

The codec input contains 200,000 INSERTs in 14,200,007 bytes. Each has an integer key, 32 bytes of TEXT and 24 bytes of BLOB. The stream uses 4 KiB chunks, consumes events immediately and retains the finished decoder.

| Operation | Δ heapUsed (B) | Δ arrayBuffers (B) | RSS (MiB) | Peak (MiB) | Time (ms) | MiB/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| decode | 90,119,040 | 0 | 290.3 | 293.3 | 90.606 | 149.46 |
| summarize | 11,408 | 0 | 78.7 | 81.2 | 48.900 | 276.94 |
| stream | 19,280 | 0 | 103.3 | 106.7 | 66.346 | 204.11 |

## Reproduce

The measured black-box test binaries include the benchmark driver. They are distinct from a library archive or a minimal application.

| Artifact | Wasm | Wasm GC | JS | Native |
| --- | ---: | ---: | ---: | ---: |
| Bytes | 255,651 | 500,924 | 882,260 | 4,683,064 |

From a source checkout, repeat the two benchmark commands for `wasm`, `wasm-gc`, `js` and `native`. Native requires a C compiler. The driver also accepts `--archive path.zip` to report the size of the supplied source package.

```sh
moon bench --target wasm --release --frozen --deny-warn --no-parallelize > bench.txt
node harness/perf_report.mjs --target wasm --input bench.txt
node --expose-gc harness/mem_bench.mjs
node --expose-gc harness/mem_bench.mjs --suite snapshot
```
