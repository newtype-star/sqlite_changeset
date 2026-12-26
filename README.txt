SQLite Session Inspector 0.1.0

Extract all files together and open index.html in a modern browser.
The page works offline without a server, Node.js or a SQLite installation.
It shows record contents. Use the included synthetic examples for public demos.

Inspect > Single update                  27-byte changeset to 22-byte patchset
Changegroup > second example             INSERT + DELETE leaves a zero-byte log
Three-way merge > Different columns      independent edits survive
Three-way merge > Same column            compare abort and both preferences

Use .changeset, .patchset or .bin for raw bytes. For hex, use .hex or .txt,
or paste complete byte pairs into the editor. Use 0x for an empty input.
An empty side inherits its partner's format. Two empty sides default to T.
Limits per input are 64 KiB binary, 256 KiB text, 32 groups, 64 columns,
128 changes and 2,048 wire cell slots.

Source: newtype-star/sqlite_changeset, commit 9d6561910ad3cc91a56d2f982ff001eba867f4ef.
Apache-2.0 (LICENSE). The MoonBit 1.0 RC3 build of engine.js includes MoonBit
core (CORE-LICENSE, CORE-NOTICE). Samples were recorded with SQLite 3.53.4.
