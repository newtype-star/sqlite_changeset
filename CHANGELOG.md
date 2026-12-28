# Changelog

## 0.2.0 — 2026-12-28

- Add immutable table snapshots and ordered replay with table filters, per-record conflict handling, atomic rollback and explicit state limits.
- Match keys with exact INTEGER/REAL comparison and BINARY, ASCII NOCASE, RTRIM or custom text rules. Detect invalid comparisons during indexed operations.
- Compute storage-exact changesets and patchsets between snapshots. Preserve key representation changes as DELETE plus INSERT. Verify supplied old values when computing a net inverse against a baseline.
- Compose consecutive edits with `Changegroup::with_schema`. Reconcile two strict branches by row, whole primary-key tuple or field. Expose both normalized diffs, a pending preview and the final packet for the common baseline.
- Add an offline conflict workbench and a two-file SQLite sync example with commit failure and retry. Check all ten new types and thirteen operations against the unchanged 0.1.0 API.
- Exercise a streaming SQLite C reference, four-target binary comparisons, mutation gates and snapshot benchmarks up to 100,000 rows.

## 0.1.0 — 2026-12-27

- Read and write SQLite Session changesets and patchsets in pure MoonBit. Support compatible and strict decoding, structural warnings, typed errors and input budgets.
- Preserve raw TEXT bytes, floating-point bit patterns and original primary-key ordinals. Invert changesets, project patchsets and measure the lost old values.
- Visit records or feed arbitrary chunks into a decoder without materializing a batch.
- Combine consecutive transactions by typed composite key. Preserve numeric storage changes that require a physical replacement.
- Analyze concurrent branches, retain independent columns and report competing writes before database apply.
- Include a command-line demo and an offline inspector in the source checkout. Verify against SQLite 3.53.4 with in-process Node tests and a separate C reference.
