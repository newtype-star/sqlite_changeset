# Offline inspector

Run `node examples/inspector/build.mjs` from the checkout with MoonBit RC3 and Node 24.22.1. Open [index.html](index.html) directly. No server, npm install or CDN is needed. Rebuild after changing the library. The generated `engine.js` includes the compiled MoonBit API and ten examples captured from in-memory SQLite sessions.

1. In **Inspect**, select **Single update · 27 bytes**. The update changes one TEXT field. Download the 22-byte patchset, then drop it back to see which values were discarded.
2. In **Changegroup**, compare two transactions in order. The second example cancels an insert with a delete. Its result is a valid zero-byte log.
3. In **Three-way merge**, compare two branches from a common database. In **Same column**, both branches change the title. Switch the policy to choose a title while retaining the independent priority and cover edits. **Different columns** merges without a preference.

The page decodes records in memory. It does not apply SQL, persist input, or send it anywhere. It displays database values, so use synthetic data for screenshots. The limits next to the editor bound the preview separately from the library's defaults. Positions and columns start at zero.

Files named `.changeset`, `.patchset` or `.bin` always retain their raw bytes. Use `.hex`, `.txt` or a `0x` prefix for hex text. An unmarked file is also recognized as hex if it has a text MIME type, contains whitespace or starts with `54` or `50`, and consists entirely of complete byte pairs after cleanup. Other files, including ambiguous raw `AB` and malformed hex, go to the decoder unchanged.

The build checks every example and replays selected results against SQLite. See [the test data](samples.mjs) for the schema and exact SQL. After building, run `node examples/inspector/test_ui.mjs` to exercise the page script and generated engine with a minimal DOM in Node, including file input, previews, error recovery and download bytes.
