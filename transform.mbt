///|
/// Protocol inversion keeps table and row order. Normalize concatenated
/// transactions with Changegroup before using an inverse for rollback.
/// Explicit new keys are swapped, including case-only key changes.
#as_free_fn
pub fn Batch::invert(self : Batch) -> Batch raise SessionError {
  if self.format != Changeset {
    raise session_error(ExpectedChangeset)
  }
  ignore(validate_batch(self, Limits::unlimited()))
  let tables = self.tables.map(t => {
    let keys = t.pk_columns()
    let changes = t.changes.map(c => {
      let op : Op = match c.op {
        Insert(row) => Delete(row.copy())
        Delete(row) => Insert(row.copy())
        Update(old~, new~) => {
          let before = new.copy()
          let after = old.copy()
          for col in keys {
            if new[col] is Undefined {
              before[col] = old[col]
              after[col] = Undefined
            }
          }
          Update(old=before, new=after)
        }
        PatchDelete(_) | PatchUpdate(_) => raise session_error(InvalidOperation)
      }
      { indirect: c.indirect, op, }
    })
    { ..t, changes, }
  })
  Batch::new(Changeset, tables)
}

///|
/// A patch carries the current key where known. A changeset may omit
/// differences SQLite considers equal (e.g. a signed-zero key).
fn patch_field(
  table : Table,
  old : Array[Cell],
  new : Array[Cell],
  col : Int32,
) -> Cell {
  if table.is_pk(col) && new[col] is Undefined {
    old[col]
  } else {
    new[col]
  }
}

///|
/// Drop old non-key values. A compact DELETE uses physical column order,
/// even when the composite PK declaration lists the columns in reverse.
#as_free_fn
pub fn Batch::to_patchset(self : Batch) -> Batch raise SessionError {
  if self.format != Changeset {
    raise session_error(ExpectedChangeset)
  }
  ignore(validate_batch(self, Limits::unlimited()))
  let tables = self.tables.map(t => {
    let keys = t.pk_columns()
    let changes = t.changes.map(c => {
      let op : Op = match c.op {
        Insert(row) => Insert(row.copy())
        Delete(old) => PatchDelete(keys.map(col => old[col]))
        Update(old~, new~) =>
          PatchUpdate(
            Array::makei(t.column_count(), col => patch_field(t, old, new, col)),
          )
        PatchDelete(_) | PatchUpdate(_) => raise session_error(InvalidOperation)
      }
      { indirect: c.indirect, op, }
    })
    { ..t, changes, }
  })
  Batch::new(Patchset, tables)
}

///|
fn copy_group(t : Table) -> Table {
  { ..t, changes: t.changes.map(c => c.copy()), }
}

///|
/// Select whole groups. Returned mutable arrays are independent. Do not
/// mutate the input from the predicate.
pub fn Batch::filter_tables(self : Batch, keep : (Table) -> Bool) -> Batch {
  Batch::new(self.format, self.tables.filter(keep).map(copy_group))
}

///|
/// Append groups verbatim, without algebraic reduction. Repeated rows are
/// meaningful here. Use Changegroup when a single net effect is required.
pub fn Batch::concat(self : Batch, other : Batch) -> Batch raise SessionError {
  if self.format != other.format {
    raise session_error(FormatMismatch)
  }
  let first = validate_batch(self, Limits::unlimited())
  let last = validate_batch(other, Limits::unlimited())
  if last > 0x7fffffff - first {
    raise session_error(LimitExceeded(TotalBytes, 0x7fffffff, 0x7fffffff))
  }
  let tables = self.tables.map(copy_group)
  for t in other.tables {
    tables.push(copy_group(t))
  }
  Batch::new(self.format, tables)
}
