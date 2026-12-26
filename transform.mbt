///|
/// Protocol inversion keeps table and row order except for same-key
/// replacement runs that change numerical representation. Normalize concatenated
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
    reverse_replacements(changes, keys)
    { ..t, changes, }
  })
  Batch::new(Changeset, tables)
}

///|
/// When the stored key changes from e.g. INTEGER 1 to REAL 1.0, inserting
/// the old row first would violate uniqueness. Reverse the entire contiguous
/// run of equal identities, so this is also an involution on repeated rows.
/// Unrelated rows, ordinary same-representation pairs and UPDATEs stay put.
fn reverse_replacements(changes : Array[Change], keys : Array[Int32]) -> Unit {
  let mut start = 0
  while start + 1 < changes.length() {
    let first = match changes[start].op {
      Delete(row) | Insert(row) => row
      _ => {
        start += 1
        continue
      }
    }
    let mut end = start + 1
    let mut retyped = false
    while end < changes.length() {
      let next = match changes[end].op {
        Delete(row) | Insert(row) => row
        _ => break
      }
      let mut equal = true
      let mut different = false
      for col in keys {
        if first[col].compare_storage(next[col]) != 0 {
          equal = false
          break
        }
        if first[col] != next[col] {
          different = true
        }
      }
      if !equal {
        break
      }
      retyped = retyped || different
      end += 1
    }
    if retyped {
      for i in 0..<((end - start) / 2) {
        let a = start + i
        let b = end - 1 - i
        let tmp = changes[a]
        changes[a] = changes[b]
        changes[b] = tmp
      }
    }
    start = end
  }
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
  let (first, _) = validate_batch(self, Limits::unlimited())
  let (last, _) = validate_batch(other, Limits::unlimited())
  if last > 0x7fffffff - first {
    raise session_error(LimitExceeded(TotalBytes, 0x7fffffff, 0x7fffffff))
  }
  let tables = self.tables.map(copy_group)
  for t in other.tables {
    tables.push(copy_group(t))
  }
  Batch::new(self.format, tables)
}
