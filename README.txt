# SQLite Session Inspector

Open [index.html](index.html) in the extracted offline distribution. In a source checkout, run `node examples/inspector/build.mjs` with MoonBit RC3 and Node 24.22.1 first. Rebuild after changing the library. The page uses four static files and requires no server, npm packages or CDN. All inputs stay in memory in the current tab. Use synthetic data for screenshots.

## Resolve two branches

1. Open **Workbench** and select **Choose by column & row**. The two logs start from the same baseline B. The four states show each touched logical row once. A pending decision temporarily uses B.
2. On the first row, select **Local** for C1 and **Remote** for C2. The title becomes `Field guide`, the priority becomes `4` and the independent cover edit survives. Select **Keep base** on the other row to retain `Archive`. Use Tab and the arrow keys to navigate the controls. Change any choice back to **Pending** to withdraw it and disable downloads.
3. Download `from-base.changeset` or its patchset projection. Before enabling a download, MoonBit encodes the result, decodes the bytes with their declared format, replays them from B and compares the complete state to the preview. **Use these files only on B.** Each edited replica requires a separate diff from its own state to the resolved preview.
4. In **Key spelling · NOCASE**, choose the entire primary key independently of the title. Both sides changed the spelling of one logical key. The two sessions on each side record a deletion followed by an insertion. A single native Session changing a key to an equivalent spelling can conflict with itself. Normalize such a log with a verified replay and a diff from the original baseline before importing it.

A patchset (P) omits old non-key values. Successful replay cannot authenticate the branch baseline. Only P is available for P inputs. P cannot be inverted or projected again.

Group, change (`#`) and column (`C`) indices start at zero. Workbench change indices refer to the normalized per-branch changesets. A spelling replacement points at the DELETE. The row number in each table counts affected logical rows starting at one. The preview shortens long display strings while retaining the original bytes.

Expand **Local** or **Remote** warnings to see findings from `Batch::lint()` on the original input. For example, `ExplicitNewKey` flags a new primary key in a changeset UPDATE. Replay looks up the old key and ignores the new key slots.

## Bring your own baseline

The first editor accepts a UTF-8 JSON file or pasted text. This example describes `t(id INTEGER PRIMARY KEY, v TEXT, w BLOB)` containing `(1, 'A', x'007F')`. Use the 27-byte update from Inspect as the local log, and `0x` as the remote log.

```json
[1, [["74", "010000", ["BINARY", "BINARY", "BINARY"], [], true,
  [[["i","1"], ["t","41"], ["b","007f"]]]]]]
```

The outer array holds version `1` and a list of tables. Each table has exactly six fields, in order.

| Field | Encoding |
| --- | --- |
| Name | Raw table-name bytes in hex |
| Primary key | One hex byte per column, `00` for a non-key, otherwise the key ordinal |
| Collations | One of `BINARY`, `NOCASE` or `RTRIM` per column |
| Required columns | Distinct zero-based integer indices. Primary key columns are already required |
| Integer key | JSON boolean, true only for a single key aliasing the rowid |
| Rows | Complete rows of tagged cells in physical column order |

Cells are `["n"]` for SQL NULL, `["i","-7"]` for a canonical decimal Int64, `["r","8000000000000000"]` for a 16-digit big-endian binary64 bit pattern, `["t","61ff"]` for raw TEXT, or `["b",""]` for an empty BLOB. Use `"0"` for integer zero. The REAL example preserves negative zero. Hex accepts either case and requires complete pairs. NaN is rejected.

MoonBit preserves numeric tokens, so `1.0` and `1e0` are invalid column indices. The RC3 JSON parser switches to an explicit stack after 128 levels by default. The baseline schema accepts at most six nested arrays.

## Other modes

- In **Inspect**, select **Single update · 27 bytes**. Download the 22-byte patchset, then drop it back to see which values were discarded.
- In **Changegroup**, compare two transactions in order. The second example cancels an insert with a delete, producing a valid zero-byte log.
- In **Three-way merge**, compare two branches without loading a snapshot. In **Same column**, switch the global policy to choose a title while retaining independent priority and cover edits. **Different columns** merges without a preference.

## Input limits and formats

Files named `.changeset`, `.patchset` or `.bin` always retain their raw bytes. Use `.hex`, `.txt` or a `0x` prefix for hex text. An unmarked file is also recognized as hex if it has a text MIME type, contains whitespace or starts with `54` or `50`, and consists entirely of complete byte pairs after cleanup. Other files, including ambiguous raw `AB` and malformed hex, go to the decoder unchanged.

The format selector applies to all current logs. In Auto mode an unmarked empty input (`0x`) inherits the other side’s format. Two unmarked empty logs default to T. Empty `.patchset` and `.changeset` files declare their format. Mixed T/P inputs are rejected. Changing an input, format or example discards all decisions and revokes live download URLs.

| Input | Binary | Hex text | Groups | Columns | Changes | Slots |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Each branch | 64 KiB | 256 KiB | 32 | 64 | 128 | 2,048 |
| Inspect | 128 KiB | 512 KiB | 64 | 64 | 256 | 4,096 |
| Net T diffs combined, or one export | 128 KiB | — | 64 | 64 | 256 | 4,096 |

Baseline JSON is limited to 1 MiB. Each stored snapshot allows 32 tables, 64 columns per table, 512 rows total, 8,192 slots and 256 KiB as a full INSERT image. While choices remain pending, the temporary preview may include rows from all three states. A final choice that exceeds the budget is rejected. Revise the selections to fit.

## Verify a build

From the checkout, run `node examples/inspector/test_ui.mjs` after building. Append an extracted static directory to test its files directly. The suite runs the page script and compiled MoonBit engine in Node with a minimal DOM, a controllable clock and real File, Blob and object URLs. It exercises stale reads, withdrawal, size boundaries and invalid inputs, and applies downloads to independent `node:sqlite` databases. Browser layout and keyboard navigation require a separate browser check. The SQL for all fourteen examples lives in `examples/inspector/samples.mjs` in the source repository.
