# Changelog

## 0.1.0 — Unreleased

- Read and write SQLite Session changesets and patchsets in pure MoonBit. Support compatible and strict decoding, structural warnings, typed errors and input budgets.
- Preserve raw TEXT bytes, floating-point bit patterns and original primary-key ordinals. Invert changesets, project patchsets and measure the lost old values.
- Visit records or feed arbitrary chunks into a decoder without materializing a batch.
- Combine consecutive transactions by typed composite key. Preserve numeric storage changes that require a physical replacement.
- Analyze concurrent branches, retain independent columns and report competing writes before database apply.
- Include a command-line demo and an offline inspector in the source checkout. Verify against SQLite 3.53.4 with in-process Node tests and a separate C reference.
