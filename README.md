# sqlite_changeset

Pure MoonBit types for SQLite Session changesets and patchsets. Preserve the
difference between an absent field, a SQL NULL and an empty value. Table metadata
owns its bytes. Text and BLOB values can borrow their input until you call `detach()`.

Run `moon test --frozen` with MoonBit 1.0 RC3. Licensed under Apache-2.0.
