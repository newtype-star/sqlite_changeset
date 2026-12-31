///|
/// Charge the requested format directly. These counters can be shared by
/// the two net T deltas in a reconciliation, never by input and output.
priv struct DeltaBudget {
  limits : Limits
  mut tables : Int32
  mut cells : Int32
  mut bytes : Int64
}

///|
fn DeltaBudget::new(limits : Limits) -> DeltaBudget raise ReplayError {
  limits.validate() catch {
    e => raise Invalid(e)
  }
  { limits, tables: 0, cells: 0, bytes: 0L, }
}

///|
fn DeltaBudget::charge(
  self : DeltaBudget,
  table : Table,
  slots : Int32,
  bytes : Int64,
) -> Unit raise ReplayError {
  let ri = table.changes.length()
  if ri == 0 {
    let (_, end) = validate_header(table, self.tables, self.limits, self.bytes) catch {
      e => raise Invalid(e)
    }
    self.bytes = end
    self.tables += 1
  }
  if slots > self.limits.max_cells - self.cells {
    raise Invalid(
      session_error(
        LimitExceeded(
          Cells,
          self.limits.max_cells,
          observed(self.cells.to_int64() + slots.to_int64()),
        ),
        table_index=self.tables - 1,
        change_index=ri,
      ),
    )
  }
  self.cells += slots
  self.bytes += bytes
  if self.bytes > self.limits.max_bytes.to_int64() {
    raise Invalid(
      session_error(
        LimitExceeded(TotalBytes, self.limits.max_bytes, observed(self.bytes)),
        table_index=self.tables - 1,
        change_index=ri,
      ),
    )
  }
}

///|
fn DeltaBudget::insert(
  self : DeltaBudget,
  table : Table,
  row : ReadOnlyArray[Cell],
) -> Unit raise ReplayError {
  self.charge(table, row.length(), image_row_bytes(row[:]))
  table.changes.push({ indirect: false, op: Insert(row[:].to_owned()), })
}

///|
fn DeltaBudget::delete_row(
  self : DeltaBudget,
  table : Table,
  row : ReadOnlyArray[Cell],
  columns : ReadOnlyArray[Int32],
  format : Format,
) -> Unit raise ReplayError {
  let op : Op = match format {
    Changeset => {
      self.charge(table, row.length(), image_row_bytes(row[:]))
      Delete(row[:].to_owned())
    }
    Patchset => {
      let size = columns.fold(init=2L, (n, i) => n + cell_size(row[i]))
      self.charge(table, columns.length(), size)
      PatchDelete(Array::makei(columns.length(), i => row[columns[i]]))
    }
  }
  table.changes.push({ indirect: false, op, })
}

///|
/// Each missing value costs one byte. Budget the exact mask before
/// materializing any array. A patch never allocates the old change row.
fn DeltaBudget::update_row(
  self : DeltaBudget,
  table : Table,
  a : ReadOnlyArray[Cell],
  b : ReadOnlyArray[Cell],
  format : Format,
) -> Unit raise ReplayError {
  let width = a.length()
  let slots = if format == Changeset { 2 * width } else { width }
  let mut size = 2L + slots.to_int64()
  for col, flag in table.pk {
    if flag != 0 {
      size += cell_size(a[col]) - 1L
    } else if a[col] != b[col] {
      size += cell_size(b[col]) - 1L
      if format == Changeset {
        size += cell_size(a[col]) - 1L
      }
    }
  }
  self.charge(table, slots, size)
  let new = Array::makei(width, i => {
    if table.pk[i] != 0 {
      if format == Patchset {
        a[i]
      } else {
        Undefined
      }
    } else if a[i] == b[i] {
      Undefined
    } else {
      b[i]
    }
  })
  let op : Op = match format {
    Changeset => {
      let old = Array::makei(width, i => {
        if table.pk[i] != 0 || new[i] != Undefined {
          a[i]
        } else {
          Undefined
        }
      })
      Update(old~, new~)
    }
    Patchset => PatchUpdate(new)
  }
  table.changes.push({ indirect: false, op, })
}

///|
/// An ordered merge with O(tree height) cursor storage. Both cursors can
/// discard a common immutable subtree without visiting any of its rows.
fn ImageTable::differences(
  self : ImageTable,
  target : ImageTable,
  ti : Int32,
  emit : (ReadOnlyArray[Cell]?, ReadOnlyArray[Cell]?) -> Unit raise ReplayError,
) -> Unit raise ReplayError {
  let schema = self.schema
  if !physical_equal(schema, target.schema) && schema != target.schema {
    raise Invalid(
      session_error(
        SchemaMismatch,
        table_index=ti,
        column_index?=if schema.raw_name == target.schema.raw_name {
          first_pk_mismatch(schema.pk, target.schema.pk)
        } else {
          None
        },
      ),
    )
  }
  schema.check_order(self.rows, ti)
  if physical_equal(self.rows, target.rows) {
    return
  }
  schema.check_order(target.rows, ti)
  // The two input trees can each be ordered while their union is not.
  // Check both representatives of each changed key against the preceding
  // two edits. Shared keys were already checked on both input paths.
  let mut prev : (ReadOnlyArray[Cell]?, ReadOnlyArray[Cell]?) = (None, None)
  let mut older = prev
  fn visit(
    a : ReadOnlyArray[Cell]?,
    b : ReadOnlyArray[Cell]?,
  ) -> Unit raise ReplayError {
    if schema.custom_key is Some(_) {
      for pair in [older, prev] {
        if pair.0 is Some(x) && b is Some(y) {
          schema.require_before(x, y, ti)
        }
        if pair.1 is Some(x) && a is Some(y) {
          schema.require_before(x, y, ti)
        }
      }
      older = prev
      prev = (a, b)
    }
    emit(a, b)
  }
  let x = self.rows.walk()
  let y = target.rows.walk()
  while true {
    x.align(y)
    match (x.stack.last(), y.stack.last()) {
      (Some(Node(a, _, _, _)), Some(Node(b, _, _, _))) => {
        let d = schema.compare_key(a[:], b[:], ti)
        if d == 0 {
          if a != b {
            visit(Some(a), Some(b))
          }
        } else if d < 0 {
          visit(Some(a), None)
        } else {
          visit(None, Some(b))
        }
        if d <= 0 {
          x.advance()
        }
        if d >= 0 {
          y.advance()
        }
      }
      (Some(Node(a, _, _, _)), _) => {
        visit(Some(a), None)
        x.advance()
      }
      (_, Some(Node(b, _, _, _))) => {
        visit(None, Some(b))
        y.advance()
      }
      _ => break
    }
  }
}

///|
fn Snapshot::delta(
  self : Snapshot,
  target : Snapshot,
  format : Format,
  budget : DeltaBudget,
  net? : Array[Array[NetEdit]],
) -> Batch raise ReplayError {
  if self.state.length() != target.state.length() {
    raise Invalid(
      session_error(
        SchemaMismatch,
        table_index=self.state.length().min(target.state.length()),
      ),
    )
  }
  let tables = []
  for ti, source in self.state {
    let table = source.schema.header()
    let columns = source.schema.columns
    source.differences(target.state[ti], ti, (before, after) => {
      if net is Some(index) {
        index[ti].push({
          group: tables.length(),
          change: table.changes.length(),
          before,
          after,
        })
      }
      if before is Some(a) && after is Some(b) && columns.all(i => a[i] == b[i]) {
        budget.update_row(table, a, b, format)
      } else {
        // A logical match with different key bytes is a replacement.
        // UPDATE cannot persist a new spelling, numeric class or zero sign.
        if before is Some(a) {
          budget.delete_row(table, a, columns, format)
        }
        if after is Some(b) {
          budget.insert(table, b)
        }
      }
    })
    if !table.changes.is_empty() {
      tables.push(table)
    }
  }
  Batch::new(format, tables)
}

///|
/// A deterministic storage-exact delta, also available as diff_tables.
/// Both images must have identical raw names, PK bytes, normalized rules
/// and constraints. Only the requested delta consumes the supplied limits.
#as_free_fn(diff_tables)
pub fn Snapshot::diff(
  self : Snapshot,
  target : Snapshot,
  format~ : Format = Changeset,
  limits~ : Limits = Limits::default(),
) -> Batch raise ReplayError {
  self.delta(target, format, DeltaBudget::new(limits))
}

///|
/// Supply the ORIGINAL baseline as receiver. Verify every provided T old
/// slot, replay the log, then return the net T needed to restore the base.
/// Unlike Batch::invert, this discards intermediate writes and indirect flags.
pub fn Snapshot::invert(
  self : Snapshot,
  batch : Batch,
  limits~ : Limits = Limits::default(),
) -> Batch raise ReplayError {
  if batch.format != Changeset {
    raise Invalid(session_error(ExpectedChangeset))
  }
  ignore(validate_batch(batch, limits)) catch {
    e => raise Invalid(e)
  }
  self.replay(batch.detach(), strict=true).snapshot.diff(self, limits~)
}
