# SQLite Session compatibility

The reference is SQLite **3.53.4** with `SQLITE_ENABLE_SESSION` and `SQLITE_ENABLE_PREUPDATE_HOOK`. See [the sources](sources.md) and [executable boundary cases](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/boundaries.mjs). Successful parsing describes a wire packet. Whether it applies also depends on the target database.

## Wire contract

A packet consists of table groups. Each header has a T (`54`) or P (`50`) marker, a column count C, exactly C primary-key bytes and a NUL-terminated name. Wire bytes are written in hex. Counts and limits use decimal. Groups must agree on format. An empty packet defaults to T unless you supply `format=Patchset`. After the first successful addition a `Changegroup` reuses its format for empty inputs. An explicit conflicting format or a wrong first marker fails immediately. `detect_format` inspects the first byte and returns `None` for empty or unknown input.

A row starts with its operation and a direct/indirect byte (`00` or `01`). Cell tags are `00` absent, `01` signed big-endian 64-bit integer, `02` big-endian binary64 bits, `03` TEXT, `04` BLOB and `05` SQL NULL. Both byte fields have a varint length. TEXT preserves invalid UTF-8. A BLOB, an empty string, an absent field and SQL NULL are distinct.

| Operation | T changeset | P patchset |
| --- | --- | --- |
| INSERT `12` | C values | C values |
| DELETE `09` | C old values | K key values in physical column order |
| UPDATE `17` | C old slots followed by C new slots | C slots, keys plus new values |
| Invert | Yes, subject to replay conditions below | No old image, `ExpectedChangeset` |

A complete image has no missing cells. Old and inserted keys must be present and non-NULL. A T UPDATE requires matching non-key masks and at least one supplied new cell. An explicit new key is permitted in compatible mode. PK bytes are ordinals. `pk_columns()` returns nonzero positions in column order and `pk_order()` sorts by ordinal with physical tie-breaking. For `02 00 01 00`, use `Table::new` with `pk_order=[2, 0]`. The SQL declaration orders C2 before C0, while a compact P DELETE stores C0 then C2. Every key check uses the original column number.

When constructing `Op::Update`, put the keys in `old` and leave the corresponding `new` slots `Undefined`. Both arrays have C slots. In `Op::PatchUpdate`, fill the key slots in the single C-slot array. For `Op::PatchDelete`, pass only the K keys in physical column order. Compatible T decoding preserves explicit new keys and flags them in `lint()`. Snapshot replay (including inversion and reconciliation) ignores these new slots. Schema-aware changegroups reject them. Schema-free composition can interpret them as a key move.

### Lengths and diagnostics

The length domain is 0 through 2,147,483,647. SQLite varints use high groups first. Each of the first eight bytes contributes seven bits. The ninth contributes eight. A continuation that already forces overflow yields `VarintOverflow` at the starting byte, even without a successor. Thus `54 88 80 80 80` overflows at byte 1, while `54 81` ends at missing byte 2. Strict mode reports an initial `80` immediately. Encoding uses the shortest spelling, at most five bytes. Compatible decoding records non-minimal lengths for `lint()`. `Batch::detach` keeps the source notes. Other transformations and `Batch::new` discard them. Display and equality ignore these notes. Lint skips indices outside the current model. After in-place edits, rebuild the batch to discard offsets whose positions are still in bounds but now refer to different data.

Offsets, table groups, rows within a group and physical column indices start at zero. A stream reports an extra 64-bit absolute offset. The byte budget still uses a host `Int`. RC3 prints this type as `Int32` in generated interfaces. A short chunk is not EOF. `finish()` checks the tail and closes the decoder. An error also closes it. Both paths release the partial row, header and scratch buffers. Reuse raises `StreamClosed` without stale table coordinates. The consumed position is independent of chunking. Process emitted rows provisionally until a successful finish if a partial transaction is unsafe. Returning `false` from `visit` skips the rest of the packet.

### Accepted representations

| Feature | Compatible | Strict | SQLite 3.53.4 observation |
| --- | --- | --- | --- |
| Empty name or non-UTF-8 name | Preserve raw bytes, lint | Reject | SQL permits the quoted empty identifier. A raw name is terminated by NUL. |
| Empty group | Preserve, lint | Reject | A zero-byte packet is valid in both modes. |
| Non-minimal length | Canonicalize on write, lint | Reject | Compatible mode accepts extended value-preserving spellings. |
| Repeated or skipped PK ordinal | Preserve, lint | Reject | `PRIMARY KEY(a,a,b)` yields `01 03 00` on a three-column table. A legacy all-one composite mask is also readable. |
| T UPDATE with new key | Preserve, lint | Reject | A NOCASE spelling change can supply a new key. |
| Key-only P UPDATE | Preserve, lint | Reject | An isolated example fails apply with SQLite error 11. |
| Same name in multiple groups | Preserve, lint | Preserve, lint | `summarize` flags ASCII-insensitive duplicates. A same-name, different-width concatenation failed apply with error 25. |
| More than 255 nonzero PK bytes or no key | Reject | Reject | Explicit library boundary even when SQLite accepts a packet with 256 visible key slots. |

Default input budgets are 16 MiB, 2,000 columns per group (hard maximum 32,767), 1,000,000 wire cell slots and 4,096 groups. A T UPDATE consumes 2C slots. A P DELETE consumes K. A group charges successful adds cumulatively, including cancellations. `add_bytes` charges actual byte length and `add_batch` charges canonical length. Both branches share one budget before cancellation. A cumulative `LimitExceeded` reports the configured limit and cumulative observation, saturating unrepresentable counts at the maximum `Int32`. The column limit is per group. `Limits::unlimited()` is intended for trusted inputs. Encoding and transforms validate their mutable inputs and preflight the representable byte count.

### What a packet cannot tell you

- **Wide keys.** Ordinal 256 wraps to zero on the wire. In a table with 256 declared PK columns, a decoder sees only 255 nonzero bytes. With 257 declared columns the next ordinal wraps to one, leaving 256 nonzero bytes. The first packet is preserved and the second exceeds this library's supported K. Never reconstruct a schema from a PK mask alone.
- **Generated columns.** In the tested `(id, a, b AS (a * 2))` schema, both VIRTUAL and STORED produced two wire columns. The database recomputed the third on replay. The session provided no expression or column name.
- **NULL keys.** Inserting a NULL key into a nullable primary key changed the database but produced no Session row. The library cannot recover an omitted row.
- **Signed zero.** Replacing a REAL key `-0.0` by `+0.0` while changing another column produced the same T bytes as leaving the key alone. The P bytes differed. Projection cannot infer an omitted sign. Raw `RealBits` equality does distinguish both signs and preserves NaN payloads in synthetic packets.
- **NOCASE.** Changing `'a'` to `'A'` in the tested NOCASE table produced an INSERT and an UPDATE. Applying the pair to its source baseline raised a conflict. Applying just the UPDATE with a changed non-key left the old key spelling in place. A key-only T UPDATE failed with SQLite error 1, and its P counterpart failed with error 11. `Batch::invert()` swaps a supplied new key. `Snapshot::invert()` computes the inverse of its actual effect. The C inverter drops it. Neither the collation nor its equality predicate is encoded.
- **Side effects.** DATA, NOTFOUND, CONFLICT, CONSTRAINT and FOREIGN_KEY are database apply outcomes. A P log cannot detect a stale non-key old value. Replaying already-recorded indirect changes with the same triggers enabled can duplicate side effects. The differential oracle separates recording from replay and checks unchanged columns too.

## Schema-free consecutive transactions

`Changegroup::new()` expects transactions in order against a compatible schema. It folds ASCII in table names, keeps the first spelling, requires equal widths and exact PK vectors, and matches TEXT/BLOB keys by bytes. It compares INTEGER and REAL numerically without first rounding an integer to binary64. Integral reals in range share their integer index key. TEXT and BLOB use distinct tags and length boundaries. SQL NULL is below numeric storage, then TEXT and BLOB. For the public comparison helper, Undefined precedes NULL and synthetic NaNs follow ordinary numbers in bit order. Neither Undefined nor NULL can be used as a key.

| Earlier \ Later | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- |
| INSERT | Conflict | Insert with the new fields | Cancel |
| UPDATE | Conflict | Earliest before, latest after | Delete with original before values |
| DELETE | Reconstruct or cancel | Conflict | Conflict |

For T, exact stored equality contracts restored columns and can cancel a row. P retains the merged write mask because it lacks old values. P DELETE followed by INSERT uses a full-width P UPDATE if there are non-keys. If all columns are keys and every stored value is identical, the pair cancels to avoid generating an unplayable key-only update. A P UPDATE uses its keys only as locators. Combined indirect flags use logical AND.

**A numeric match can require two output records.** If a deletion removes INTEGER 1 and the next insertion stores REAL 1.0, a SQLite UPDATE would retain the old storage class. One indexed identity therefore emits adjacent DELETE and INSERT records. For inversion, a contiguous run of numeric-equivalent INSERT/DELETE identities with a change in stored key representation runs in reverse order, deleting the new value first. Other rows keep their order. This exception also covers a change in zero sign when both representations are actually supplied.

An explicit T key move reserves its old and current identities while pending. New operations follow the current key. Moving off the original logical key turns a replacement into one sparse T UPDATE. Unchanged non-key columns stay absent, so an independent edit survives a merge. Moving back does not reconstruct the replacement pair. An overlapping identity, a stale original key or an impossible operation pair raises `SequenceConflict`. The error identifies the input group, row and key column. For a destination collision, the first physically ordered component whose logical value changed takes priority over a repeated key. The add is atomic. Output uses first-seen group order and then first surviving row order. Empty groups disappear.

SQLite's C changegroup can silently ignore conflicting operations, use serialized numeric keys and emit hash-bucket order. [Native comparisons](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/native_ref.mjs) assert equal bytes on the common subset and test these differences separately. No byte comparison is claimed outside that subset. Normalize concatenated transactions before inversion. The library does not validate a complete history of old values against an actual database.

## Schema-free branches from one baseline

Both branches are first normalized independently. Each report refers to those output positions. A replacement pair is indexed as one row and reported at its deletion. A disjoint update preserves both write masks. Identical inserts, equal written cells and convergent deletes appear in `resolved`. Distinct stored types, different REAL bits or different TEXT bytes count as different writes.

A numeric match locates a row. Every old value present in both T branches, including a key, must also have identical storage class and bits. For P, a pair of DELETEs supplies two compact old keys even if one or both deletes begin replacements. Different old keys contradict the baseline. When both replacements start with the same key, only components that differ from it count as key writes. A plain P UPDATE supplies a locator only.

`AbortOnConflict` raises without a partial result. `PreferLocal` and `PreferRemote` can choose competing insertions, an update versus a deletion, or disputed columns. Neither can repair contradictory old values, incompatible existence assumptions or schema mismatches. A rejected row makes no destination claim.

`analyze_conflicts` checks for unavoidable key collisions without building an output batch. A fixed move can be blocked by a different row under each preference. The analysis reports that move because both choices would fail at the same source. If two different moves each fail under only one preference, the analysis omits both collisions. The selected policy's report identifies the failing move. On failure, `merge_three_way` can call `on_conflict` with the complete report for that policy before raising. Input validation failures have no such report. The error location is on the normalized local branch.

Session bytes cannot establish custom collations, unique-index rules, triggers or referential integrity. Apply the merged log once to the shared baseline in SQLite and handle actual database conflicts there.

## Snapshot contract

`TableImage::new` is a descriptor. `Snapshot::new` validates the images and takes ownership of a detached copy. It reads only `header.raw_name` and `header.pk`. Existing `header.changes` are ignored. Names must be distinct under ASCII case folding. A row must have exactly C stored cells. No cell may be Undefined or NaN. Primary keys are non-NULL. A column can occur once in each of `collations` and `not_null`, even if it is a key. The latter accommodates `PRAGMA table_xinfo` on WITHOUT ROWID tables. Repeated or out-of-range entries in either list fail.

`tables()` returns fresh headers with no changes, fresh row arrays and ascending physical column overrides. It drops explicit BINARY rules and redundant non-NULL requirements on keys. Tables sort by folded name in bytewise lexical order. Rows sort by the declared primary key, breaking ordinal ties by physical column. An empty table is part of the schema. Snapshot equality is exactly equality of these exported images. It ignores budgets, insertion order and tree shape. A snapshot never retains the caller's mutable arrays.

### Finding a key

The storage order is NULL, numbers, TEXT, BLOB. INTEGER and REAL compare by exact numeric value, including beyond 2^53 and at the Int64 limits. Signed zeros locate the same row. Infinities are supported for ordinary columns. Only two TEXT values use a column's collation. BLOBs always compare byte by byte. Non-key TEXT columns use the same rules for ordinary DATA checks.

| `Collation` | Meaning of `compare(a, b)`, always −1, 0 or 1 |
| --- | --- |
| `binary()` | Unsigned bytes in lexical order, including embedded NULs. |
| `nocase()` | Fold only ASCII A–Z to a–z. Stop at a shared NUL, then compare original byte lengths. No Unicode case folding. |
| `rtrim()` | Ignore only trailing bytes 0x20. A tab is significant. |
| `custom(f)` | Take the sign of `f(a, b)` before negating or testing it. Reuse the same constructed rule across images. |

A custom comparator must be a deterministic, side-effect-free total preorder over bytes. Each construction has a fresh internal integer identity, even for the same closure. Both text and debug displays say `Custom`. During replay and construction the library checks reflexivity and the signs in both directions for comparisons it uses. It checks for ambiguous neighboring matches and audits custom-key trees at construction, on changed roots at commit, and once per distinct root in a diff. Reconciliation checks the two edited branches against each other before asking for decisions on that table. These checks catch broken orders, including short cycles, on observed keys. They cannot prove an arbitrary function transitive on all inputs. Standalone `compare` has no table context and just returns the normalized comparison.

`integer_pk=true` describes one INTEGER PRIMARY KEY alias. Stored images require Integer, including Int64 minimum. Ordinary replay accepts an integral REAL strictly inside (−2^63, 2^63) and writes an Integer on insertion. Other non-NaN REALs, TEXT and BLOB cannot locate a row and produce `NotFound`. Inserting them raises `UnsupportedNumber`. This model does not convert text such as '1' by SQL affinity. Strict T keys and strict INSERTs in either format require Integer. P UPDATE and DELETE locators retain ordinary numeric lookup even in strict replay.

## Ordered replay

`apply(base, batch)` and `base.apply(batch)` have the same behavior.

1. Validate the entire mutable input and its budget. Detach it before invoking user code. If the original wire length matters, also pass the limit to `decode`.
2. Remove empty groups from the execution sequence. For each consecutive run with the same ASCII-folded name, call `filter` once with the first nonempty group's raw name. A rejected run counts towards the input limits and `filtered`. There is no target lookup, UPDATE check, NaN check or conflict callback for that run.
3. For a selected group, require an existing table with exactly the same width and PK bytes. Process its records before asking about a later run. Every record sees the preceding writes. An UPDATE needs a non-key write. A T UPDATE with new key slots locates the old key and ignores those new slots. A compact P DELETE uses its K slots directly. Coordinates always refer to the physical table.
4. Locate the key, compare the supplied old non-keys of T DELETE or UPDATE logically, and check the complete proposed row against `not_null`. P supplies no old non-key evidence. An UPDATE changes only supplied non-keys. No write starts another implicit transaction.

| Event | `current` | `column_index` | Allowed actions |
| --- | --- | --- | --- |
| `Data` | Current full row | First old non-key mismatch | Abort, Omit, Replace |
| `NotFound` | None | None | Abort, Omit |
| `KeyConflict` | Current full row | None | Abort, Omit, Replace |
| `Constraint` | None | First required column that would be NULL | Abort, Omit |

The default is Abort. Each callback receives new copies of `incoming` and the optional row. Replace forces the requested operation. If that candidate violates NOT NULL, the next event is Constraint. Omit there leaves the row as it was before this record. A successful separate DELETE is never undone by omitting a later INSERT. A failed call publishes neither changes nor counts. Side effects in user code are outside that guarantee.

On success, `inserts + updates + deletes + omitted + filtered` is the input record count. An update to an identical value counts as a write. A forced INSERT still counts as one INSERT. `replaced` counts only successful forced writes. `conflicts` counts events, including second callbacks.

### Differences from a database

The replay model handles primary keys and explicit NOT NULL columns. It does not run SQL, affinity, defaults, generated columns, triggers, other unique indexes, CHECKs, foreign keys or rebasing. Supply actual stored values. SQLite may skip a missing or incompatible table, populate extra columns, coerce text rowids or defer constraints and reorder retries within a table. This library requires selected schemas to match and exposes failed writes immediately in packet order. A real Session can also emit a self-conflicting INSERT plus explicit-key UPDATE after one NOCASE spelling edit. Resolve that packet with ordinary `apply` and take a diff, or use a separately verified final image. Strict replay will not guess a resolution.

## Storage-exact deltas and reversal

`before.diff(after)` and `diff_tables(before, after)` require matching raw table names, PK bytes, normalized collations, non-NULL columns and rowid flags. Each snapshot has its own quota. Only the requested output is charged to the supplied limits. Applying the packet to a smaller-quota receiver may still fail. Output follows canonical table and logical key order, skips unchanged tables, clears indirect flags and retains the requested format even when empty.

| Before and after at one logical key | T | P |
| --- | --- | --- |
| Present only before | Full DELETE | Compact DELETE |
| Present only after | Full INSERT | Full INSERT |
| Same stored cells | Nothing | Nothing |
| Same stored key, different non-keys | Old keys and symmetric old/new masks | Keys and changed non-keys |
| Equivalent key with a different spelling, numeric type or zero sign | DELETE immediately followed by INSERT | Compact DELETE immediately followed by INSERT |

A different logical key is a separate identity. Deliberate changes to non-key bytes survive even if they compare equal under NOCASE. P is produced directly and agrees with projecting the corresponding T. A sorted, weight-balanced tree shares untouched paths between snapshots. Equality and diff skip physically shared immutable subtrees. For built-in keys a sparse update to k of N rows typically visits O(k log(1 + N/k)) tree nodes in the diff. Independent images may require a full scan. Custom primary keys add a linear order audit.

Use `base.invert(t)` with the **original** baseline. Strict replay checks each supplied old T slot, including the key, against its exact storage type and bits at that step. It then computes a net T back to the baseline. This eliminates intermediate changes and indirect flags. P cannot be inverted this way. The original `Batch::invert()` remains a wire transform. It has no collation and can invert a NOCASE replacement in an order that conflicts on replay.

`Changegroup::with_schema(base)` retains just the schema. It checks the selected header, constraints on supplied cells and canonical integer rowids. It rejects explicit new-key or key-only updates with `InvalidUpdate`. Invalid key values or detected comparison failures on keys give `InvalidKey`, and invalid non-keys give `InvalidField`. The error type remains `SessionError`. It preserves atomic adds, cumulative budgets and first-seen ordering. It cannot verify that a row exists or that old values are true. For non-rowid numeric keys and non-BINARY TEXT keys, even byte-identical P locators can conceal a different original spelling or zero sign. A DELETE followed by an INSERT therefore keeps both when the old representation is uncertain. This also protects all-key tables.

## Reconciliation against a common image

`base.reconcile(lhs, rhs)` takes two T logs or two P logs. It strictly replays each in isolation from B. T old slots must match exactly. P locators compare logically, so an equivalent spelling is sufficient. Neither format supplies evidence about columns it does not mention. **P cannot authenticate the branch baseline.** Establish that both replicas started at B independently.

`local_state` and `remote_state` are the resulting L and R. `local_diff` and `remote_diff` are the net **T** deltas from B, even for P inputs. Reports index those deltas, pointing to the DELETE of a replacement. `decide(raw_name, conflict)` sees disputed items in table, logical key and physical column order. The report keeps the disputes even after decisions. Automatic resolutions are separate.

- Concurrent identical inserts and double deletes converge. Competing inserts or update versus delete require one whole-row decision.
- A non-key changed by only one side goes through. Identical writes converge. Different writes to that column require one decision. Non-overlapping updates produce one `DisjointUpdateAutoMerged` entry.
- If one side alone changes the stored PK representation, keep that tuple. A non-key edit on the other side earns one `DisjointUpdateAutoMerged` with no column, even if the non-key writes conflict or converge. This entry describes the automatic key choice. Schema-free `analyze_conflicts` requires disjoint write masks for that entry.
- If both choose the same new tuple, record one `ConvergentUpdateColumn` at the first physical key column that changed from B. For different tuples, ask once at the first physical key column where L and R differ. Non-keys still receive their own decisions. Schema-free `merge_three_way` can combine independent numeric representation changes component by component. Snapshot reconciliation always selects a complete key tuple.

`Local`, `Remote` and `KeepBase` choose at the indicated granularity. `Pending` is the default. It shows the baseline choice in `preview` and withholds `from_base`. Once every dispute is decided, the result includes `Some(packet)` in the input format, including a possible zero-byte packet. Apply that packet **only to B**. Use `local_state.diff(preview)` or `remote_state.diff(preview)` for an edited copy. Verify its exact starting state inside a transaction and compare the stored target before committing. Commits to independent files can succeed separately. Retry only after checking which state each file holds.

## Quotas and diagnostics

State quotas cover all tables including empty headers, the width of each table, all rows, full-width cells and the encoded bytes of the complete INSERT image. The byte charge is `2 + varintSize(C) + C + name.length` per header plus two operation bytes and the encoded cells per row. `max_rows` defaults to `limits.max_cells`. Committed snapshots inherit the receiver's quotas. Final state is checked at commit, so a temporary insert followed by a delete need not fit the final row budget. Logical limits do not predict heap or process size.

For reconciliation the two input logs share a budget before cancellation. The two net T logs share a fresh budget. Each branch must fit B. **While `pending > 0`, use `preview` for display only.** It can combine values from B, L and R and retains any larger quotas needed to hold that combination. Do not use it as a baseline or replica diff target. Resolve from B again. A final choice must fit B's original state quotas, and its packet must fit a fresh output budget. Failure raises an error.

| `ReplayError` | When and where |
| --- | --- |
| `Invalid(SessionError)` | Structural, schema, format and wire-budget errors. For images, invalid rule indices give `InvalidColumns`, multiple rowid columns give `InvalidPrimaryKey`, a missing or noncanonical key gives `InvalidKey`, and an absent or forbidden NULL non-key gives `InvalidField`. |
| `InvalidRowLimit`, `RowLimit` | Negative row limit or excessive total rows. Wide observations saturate at Int32 maximum in diagnostics. |
| `DuplicateKey` | Input table and earliest second occurrence among duplicate logical keys, before sorting. |
| `InvalidCollation` | Table and offending physical column of an observed comparator violation. |
| `UnsupportedNumber`, `KeyOnlyUpdate` | NaN in a consumed value, an unsupported ordinary rowid insertion, or an UPDATE without non-key writes. |
| `Aborted`, `InvalidAction` | A default or explicit Abort, or Replace on NotFound or Constraint. |
| `CallbackFailed` | Filter, conflict or decision callback raised. Filter has no row or column. Decisions use the normalized left coordinates. No exception object or callback text is retained. |
| `OldMismatch` | Strict T replay found the row but a supplied old slot differed in storage. An absent row gives `Aborted(NotFound, …)`. |
| `OnBranch` | Structural or replay failure on a specific side, `remote=false` for left. Joint format and input-budget failures are reported directly. |

Construction uses indices in the input image array. Replay uses original group and row indices even after filtering. A replay commit audit reports the last selected group that changed the table's root. A schema-aware changegroup audit reports the first nonempty group for that table in the current batch. Diff and merged previews use canonical table order. A compact key's reported column is always its physical position. All indices are zero-based.

## Scope of native comparisons

The randomized C checks use BINARY, NOCASE, RTRIM, a custom ASCII rule that ignores hyphens, mixed numeric storage, and an INTEGER PRIMARY KEY table with a required non-key. The last stratum isolates NOT NULL faults so that SQLite's deferred retries cannot move a callback past another record or nest a replacement conflict. The generator fixes this domain before execution and counts distinct baseline/log pairs. No failing output is discarded.

Separate fixtures assert the observed C result and the library result independently. They exercise multi-record constraint retries, replacement followed by constraint omission, TEXT rowid affinity, NaN, key-only updates, skipped or wider tables and full NOCASE Session recordings. A difference there documents a boundary. It does not count as a randomized match.
