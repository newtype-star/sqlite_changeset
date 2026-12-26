# SQLite Session compatibility

The reference is SQLite **3.53.4** with `SQLITE_ENABLE_SESSION` and `SQLITE_ENABLE_PREUPDATE_HOOK`. See [the sources](sources.md) and [executable boundary cases](../harness/boundaries.mjs). Successful parsing describes a wire packet. Whether it applies also depends on the target database.

## Wire contract

A packet consists of table groups. Each header has a T (`54`) or P (`50`) marker, a column count C, exactly C primary-key bytes and a NUL-terminated name. Wire bytes are written in hex. Counts and limits use decimal. Groups must agree on format. An empty packet needs `format=Patchset` to retain P identity. `detect_format` inspects the first byte and returns `None` for empty or unknown input.

A row starts with its operation and a direct/indirect byte (`00` or `01`). Cell tags are `00` absent, `01` signed big-endian 64-bit integer, `02` big-endian binary64 bits, `03` TEXT, `04` BLOB and `05` SQL NULL. Both byte fields have a varint length. TEXT preserves invalid UTF-8. A BLOB, an empty string, an absent field and SQL NULL are distinct.

| Operation | T changeset | P patchset |
| --- | --- | --- |
| INSERT `12` | C values | C values |
| DELETE `09` | C old values | K key values in physical column order |
| UPDATE `17` | C old slots followed by C new slots | C slots, keys plus new values |
| Invert | Yes, subject to replay conditions below | No old image, `ExpectedChangeset` |

A complete image has no missing cells. Old and inserted keys must be present and non-NULL. A T UPDATE requires matching non-key masks and at least one supplied new cell. An explicit new key is permitted in compatible mode. PK bytes are ordinals. `pk_columns()` returns nonzero positions in column order and `pk_order()` sorts by ordinal with physical tie-breaking. In `02 00 01 00` a P DELETE stores C0 then C2. Every key check uses the original column number.

### Lengths and diagnostics

The length domain is 0 through 2,147,483,647. SQLite varints use high groups first. Each of the first eight bytes contributes seven bits. The ninth contributes eight. A continuation that already forces overflow yields `VarintOverflow` at the starting byte, even without a successor. Thus `54 88 80 80 80` overflows at byte 1, while `54 81` ends at missing byte 2. Strict mode reports an initial `80` immediately. Encoding uses the shortest spelling, at most five bytes. Compatible decoding records non-minimal lengths for `lint()`. A newly constructed or transformed model has no incoming length spellings.

Offsets, table groups, rows within a group and physical column indices start at zero. A stream reports an extra 64-bit absolute offset. The byte budget still uses a host `Int`. RC3 prints this type as `Int32` in generated interfaces. A short chunk is not EOF. `finish()` checks the tail and closes the decoder. Errors also close it. Process emitted rows provisionally until a successful finish if a partial transaction is unsafe. Returning `false` from `visit` skips the rest of the packet.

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

Default input budgets are 16 MiB, 2,000 columns per group (hard maximum 32,767), 1,000,000 wire cell slots and 4,096 groups. A T UPDATE consumes 2C slots. A P DELETE consumes K. A group charges successful adds cumulatively, including cancellations. `add_bytes` charges actual byte length and `add_batch` charges canonical length. Both branches share one budget. `Limits::unlimited()` is intended for trusted inputs. Encoding and transforms validate their mutable inputs and preflight the representable byte count.

### What a packet cannot tell you

- **Wide keys.** Ordinal 256 wraps to zero on the wire. In a table with 256 declared PK columns, a decoder sees only 255 nonzero bytes. With 257 declared columns the next ordinal wraps to one, leaving 256 nonzero bytes. The first packet is preserved and the second exceeds this library's supported K. Never reconstruct a schema from a PK mask alone.
- **Generated columns.** In the tested `(id, a, b AS (a * 2))` schema, both VIRTUAL and STORED produced two wire columns. The database recomputed the third on replay. The session provided no expression or column name.
- **NULL keys.** Inserting a NULL key into a nullable primary key changed the database but produced no Session row. The library cannot recover an omitted row.
- **Signed zero.** Replacing a REAL key `-0.0` by `+0.0` while changing another column produced the same T bytes as leaving the key alone. The P bytes differed. Projection cannot infer an omitted sign. Raw `RealBits` equality does distinguish both signs and preserves NaN payloads in synthetic packets.
- **NOCASE.** Changing `'a'` to `'A'` in the tested NOCASE table produced an INSERT and an UPDATE. Applying the pair to its source baseline raised a conflict. Applying just the UPDATE with a changed non-key left the old key spelling in place. A key-only T UPDATE failed with SQLite error 1, and its P counterpart failed with error 11. This library swaps a supplied new key on inversion. The C inverter drops it. Neither the collation nor its equality predicate is encoded.
- **Side effects.** DATA, NOTFOUND, CONFLICT, CONSTRAINT and FOREIGN_KEY are database apply outcomes. A P log cannot detect a stale non-key old value. Replaying already-recorded indirect changes with the same triggers enabled can duplicate side effects. The differential oracle separates recording from replay and checks unchanged columns too.

## Consecutive transactions

`Changegroup` expects transactions in order against a compatible schema. It folds ASCII in table names, keeps the first spelling, requires equal widths and exact PK vectors, and matches TEXT/BLOB keys by bytes. It compares INTEGER and REAL numerically without first rounding an integer to binary64. Integral reals in range share their integer index key. TEXT and BLOB use distinct tags and length boundaries. SQL NULL is below numeric storage, then TEXT and BLOB. For the public comparison helper, Undefined precedes NULL and synthetic NaNs follow ordinary numbers in bit order. Neither Undefined nor NULL can be used as a key.

| Earlier \ Later | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- |
| INSERT | Conflict | Insert with the new fields | Cancel |
| UPDATE | Conflict | Earliest before, latest after | Delete with original before values |
| DELETE | Reconstruct or cancel | Conflict | Conflict |

For T, exact stored equality contracts restored columns and can cancel a row. P retains the merged write mask because it lacks old values. P DELETE followed by INSERT uses a full-width P UPDATE if there are non-keys. If all columns are keys and every stored value is identical, the pair cancels to avoid generating an unplayable key-only update. A P UPDATE uses its keys only as locators. Combined indirect flags use logical AND.

**A numeric match can require two output records.** If a deletion removes INTEGER 1 and the next insertion stores REAL 1.0, a SQLite UPDATE would retain the old storage class. One indexed identity therefore emits adjacent DELETE and INSERT records. For inversion, a contiguous run of numeric-equivalent INSERT/DELETE identities with a change in stored key representation runs in reverse order, deleting the new value first. Other rows keep their order. This exception also covers a change in zero sign when both representations are actually supplied.

An explicit T key move reserves its old and current identities while pending. New operations follow the current key. An overlapping identity, a stale original key or an impossible operation pair raises `SequenceConflict`. The error identifies the input group, row and key column. The add is atomic. Output uses first-seen group order and then first surviving row order. Empty groups disappear.

SQLite's C changegroup can silently ignore conflicting operations, use serialized numeric keys and emit hash-bucket order. [Native comparisons](../harness/native_ref.mjs) assert equal bytes on the common subset and test these differences separately. No byte comparison is claimed outside that subset. Normalize concatenated transactions before inversion. The library does not validate a complete history of old values against an actual database.

## Branches from one baseline

Both branches are first normalized independently. Each report refers to those output positions. A replacement pair is indexed as one row and reported at its deletion. A disjoint update preserves both write masks. Identical inserts, equal written cells and convergent deletes appear in `resolved`. Distinct stored types, different REAL bits or different TEXT bytes count as different writes.

`AbortOnConflict` raises without a partial batch. `PreferLocal` and `PreferRemote` choose a competing insertion, an update versus a deletion, or the disputed columns of two updates. Contradictory supplied old values, incompatible existence assumptions, colliding new keys and schema mismatches fail under every policy. Use `analyze_conflicts` for the full report before choosing a policy. Independent branches cannot establish custom collations, unique-index rules, triggers or referential integrity from Session bytes. Apply the merged log once to the shared baseline in SQLite and handle actual database conflicts there.
