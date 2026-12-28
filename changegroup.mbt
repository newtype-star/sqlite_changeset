///|
/// Counts for successful adds. A cancellation is a pair that removed a
/// pending row. Input groups and slots are charged even if they cancel.
#derive(Eq, @debug.Debug)
pub struct ChangegroupStats {
  input_bytes : Int32
  input_tables : Int32
  input_cells : Int32
  input_changes : Int32
  output_tables : Int32
  output_changes : Int32
  cancellations : Int32
}

///|
pub impl Show for ChangegroupStats with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
#derive(Eq, @debug.Debug)
priv struct GroupRow {
  original : Bytes
  current : Bytes
  change : Change
  composed : Bool
  // A logical UPDATE can require a physical delete + insert. Keep the
  // original deletion so all unchanged columns are recoverable.
  replacement : Op?
}

///|
/// Map iterates in insertion order. A stable row number preserves a row's
/// position when an update moves its primary key.
#derive(Eq, @debug.Debug)
priv struct GroupTable {
  raw_name : Bytes
  pk : Bytes
  columns : Array[Int32]
  index : Map[Bytes, Int32]
  rows : Map[Int32, GroupRow]
  logical : RowTree[GroupLocator]
}

///|
/// Accumulates consecutive transactions in one format. Table names use
/// ASCII case folding. Text keys use byte equality unless with_schema
/// supplies another collation.
#derive(Eq, @debug.Debug)
struct Changegroup {
  limits : Limits
  schemas : Map[Bytes, ImageSchema]?
  tables : Map[Bytes, GroupTable]
  mut format : Format?
  mut counts : ChangegroupStats
}

///|
pub impl Show for Changegroup with fn output(self, logger) {
  logger.write_string(
    "Changegroup(format=\{@debug.to_string(self.format)}, stats=\{self.counts})",
  )
}

///|
/// Bytes, cells and table groups are cumulative input limits. The column
/// limit applies per table. Each output slot uses at most one input payload
/// and no source slot is duplicated, even for DELETE followed by INSERT.
/// The first successful add fixes the format, including an empty batch.
pub fn Changegroup::new(limits~ : Limits = Limits::default()) -> Changegroup {
  {
    limits,
    schemas: None,
    tables: Map([]),
    format: None,
    counts: {
      input_bytes: 0,
      input_tables: 0,
      input_cells: 0,
      input_changes: 0,
      output_tables: 0,
      output_changes: 0,
      cancellations: 0,
    },
  }
}

///|
/// Return a snapshot of the committed counters.
pub fn Changegroup::stats(self : Changegroup) -> ChangegroupStats {
  self.counts
}

///|
fn Changegroup::remaining(self : Changegroup) -> Limits {
  Limits::new(
    max_bytes=self.limits.max_bytes - self.counts.input_bytes,
    max_cells=self.limits.max_cells - self.counts.input_cells,
    max_tables=self.limits.max_tables - self.counts.input_tables,
    max_columns=self.limits.max_columns,
  )
}

///|
/// Validation uses the remaining allowance. Report the original ceiling
/// and cumulative observation while preserving the failing input's location.
fn Changegroup::cumulative(
  self : Changegroup,
  e : SessionError,
) -> SessionError {
  guard e.code() is LimitExceeded(budget, _, seen) else { return e }
  let (limit, prior) = match budget {
    TotalBytes => (self.limits.max_bytes, self.counts.input_bytes)
    Tables => (self.limits.max_tables, self.counts.input_tables)
    Cells => (self.limits.max_cells, self.counts.input_cells)
    Columns => return e
  }
  let total = observed(prior.to_int64() + seen.to_int64())
  SessionError(
    code=LimitExceeded(budget, limit, total),
    offset=e.offset(),
    table_index=e.table_index(),
    change_index=e.change_index(),
    column_index=e.column_index(),
    stream_offset=e.stream_offset(),
  )
}

///|
/// Validate against the remaining limits and add atomically. Charges the
/// canonical encoding length. Failed adds leave the group unchanged.
/// A moved key can be updated or deleted by its new value. Both ends of
/// the move remain reserved until it is undone or folded into another op.
/// SequenceConflict reports overlapping keys and impossible operation pairs.
/// The caller is responsible for supplying consecutive transactions.
pub fn Changegroup::add_batch(
  self : Changegroup,
  batch : Batch,
) -> Unit raise SessionError {
  let (size, cells) = validate_batch(batch, self.remaining()) catch {
    e => raise self.cumulative(e)
  }
  self.accumulate(batch, size, cells)
}

///|
/// Decode against the remaining limits and add atomically. Charges actual
/// wire length, including any extra bytes in compatible varints.
/// Pass format=Patchset for a zero-byte first patchset. Later empty
/// transactions inherit the format locked by the first successful add.
pub fn Changegroup::add_bytes(
  self : Changegroup,
  data : BytesView,
  format? : Format,
  mode~ : DecodeMode = Compatible,
) -> Unit raise SessionError {
  if format is Some(f) && self.format is Some(locked) && f != locked {
    raise session_error(FormatMismatch)
  }
  let expected = if format is None { self.format } else { format }
  let (batch, cells) = decode_counted(
    data,
    format?=expected,
    mode~,
    limits=self.remaining(),
  ) catch {
    e => raise self.cumulative(e)
  }
  self.accumulate(batch, data.length(), cells)
}

///|
/// First-seen table order, then first surviving row order. Empty groups
/// disappear. Returned rows never expose the group's mutable arrays.
pub fn Changegroup::output(self : Changegroup) -> Batch {
  self.snapshot(copy_rows=true)
}

///|
/// Encode the accumulated batch without exposing internal arrays.
pub fn Changegroup::encode(self : Changegroup) -> Bytes raise SessionError {
  self.snapshot(copy_rows=false).encode()
}

///|
fn Changegroup::snapshot(self : Changegroup, copy_rows~ : Bool) -> Batch {
  Batch::new(
    self.format.unwrap_or(Changeset),
    self.live_tables().map(t => t.materialize(copy_rows~)),
  )
}

///|
fn Changegroup::live_tables(self : Changegroup) -> Array[GroupTable] {
  let tables = []
  for _, table in self.tables {
    if !table.rows.is_empty() {
      tables.push(table)
    }
  }
  tables
}

///|
fn GroupTable::materialize(self : GroupTable, copy_rows~ : Bool) -> Table {
  let changes = Array(capacity=self.rows.length())
  for _, row in self.rows {
    append_change(changes, row.change, row.replacement, copy_rows~)
  }
  { raw_name: self.raw_name, pk: self.pk, changes, }
}

///|
/// A SQLite UPDATE uses keys as locators. If DELETE + INSERT changed
/// their stored representation, applying a sparse UPDATE would lose it.
fn append_change(
  changes : Array[Change],
  change : Change,
  replacement : Op?,
  copy_rows~ : Bool,
) -> Unit {
  let indirect = change.indirect
  match (replacement, change.op) {
    (Some(Delete(old)), Update(new~, ..)) => {
      let row = new.copy()
      fill_undefined(row, old)
      changes.push({
        indirect,
        op: Delete(if copy_rows { old.copy() } else { old }),
      })
      changes.push({ indirect, op: Insert(row), })
    }
    (Some(PatchDelete(keys)), PatchUpdate(row)) => {
      changes.push({
        indirect,
        op: PatchDelete(if copy_rows { keys.copy() } else { keys }),
      })
      changes.push({
        indirect,
        op: Insert(if copy_rows { row.copy() } else { row }),
      })
    }
    _ => changes.push(if copy_rows { change.copy() } else { change })
  }
}

///|
/// Only touched entries are staged. A newly allocated map can be populated
/// directly because it remains private until the entire add has succeeded.
priv struct GroupDelta[K, V] {
  base : Map[K, V]
  pending : Map[K, V?]?
}

///|
fn[K : Hash + Eq, V] GroupDelta::get(self : GroupDelta[K, V], key : K) -> V? {
  if self.pending is Some(changes) && changes.get(key) is Some(value) {
    return value
  }
  self.base.get(key)
}

///|
fn[K : Hash + Eq, V] GroupDelta::put(
  self : GroupDelta[K, V],
  key : K,
  value : V?,
) -> Unit {
  if self.pending is Some(changes) {
    changes[key] = value
  } else if value is Some(v) {
    self.base[key] = v
  } else {
    self.base.remove(key)
  }
}

///|
fn[K : Hash + Eq, V] GroupDelta::commit(self : GroupDelta[K, V]) -> Unit {
  if self.pending is Some(changes) {
    for key, value in changes {
      match value {
        Some(v) => self.base[key] = v
        None => self.base.remove(key)
      }
    }
  }
}

///|
priv struct GroupEdit {
  table : GroupTable
  schema : ImageSchema?
  mut first_group : Int32?
  index : GroupDelta[Bytes, Int32]
  rows : GroupDelta[Int32, GroupRow]
  mut logical : RowTree[GroupLocator]
  mut extra_records : Int32
}

///|
fn GroupEdit::new(
  previous : GroupTable?,
  input : Table,
  schema : ImageSchema?,
) -> GroupEdit {
  let table = match previous {
    Some(t) => t
    None =>
      {
        raw_name: input.raw_name,
        pk: input.pk,
        columns: input.pk_columns(),
        index: Map([]),
        rows: Map([]),
        logical: Empty,
      }
  }
  {
    table,
    schema,
    first_group: None,
    logical: table.logical,
    extra_records: 0,
    index: {
      base: table.index,
      pending: if previous is None {
        None
      } else {
        Some(Map([]))
      },
    },
    rows: {
      base: table.rows,
      pending: if previous is None {
        None
      } else {
        Some(Map([]))
      },
    },
  }
}

///|
fn Changegroup::accumulate(
  self : Changegroup,
  batch : Batch,
  size : Int32,
  cells : Int32,
) -> Unit raise SessionError {
  if self.format is Some(fmt) && fmt != batch.format {
    if !batch.tables.is_empty() {
      raise session_error(FormatMismatch, table_index=0)
    }
    raise session_error(FormatMismatch)
  }
  let edits : Map[Bytes, GroupEdit] = Map([])
  let before = self.counts
  let mut ordinal = before.input_changes
  let mut cancellations = before.cancellations
  for table_index, input in batch.tables {
    let name = fold_name(input.raw_name)
    let schema = match self.schemas {
      None => None
      Some(schemas) => {
        guard schemas.get(name) is Some(s) else {
          raise session_error(SchemaMismatch, table_index~)
        }
        if first_pk_mismatch(input.pk, s.pk) is Some(col) {
          raise session_error(SchemaMismatch, table_index~, column_index=col)
        }
        Some(s)
      }
    }
    let edit = edits.get_or_init(name, () => {
      GroupEdit::new(self.tables.get(name), input, schema)
    })
    if first_pk_mismatch(input.pk, edit.table.pk) is Some(col) {
      raise session_error(SchemaMismatch, table_index~, column_index=col)
    }
    if edit.first_group is None && !input.changes.is_empty() {
      edit.first_group = Some(table_index)
    }
    for change_index, row in input.changes {
      let incoming = row.detach()
      let cancelled = match schema {
        Some(s) =>
          edit.add_scoped(
            s, input, incoming, ordinal, table_index, change_index,
          )
        None =>
          edit.add(
            input,
            incoming,
            ordinal,
            table_index,
            change_index,
            row_key(input, incoming, columns=edit.table.columns),
          )
      }
      if cancelled {
        cancellations += 1
      }
      ordinal += 1
    }
  }
  // Repeated groups may address just one table. Audit each final root
  // exactly once, while every staged edit can still be discarded.
  for _, edit in edits {
    if edit.schema is Some(s) && edit.first_group is Some(ti) {
      s.audit(edit.logical, ti, item => item.key, compact=true) catch {
        e => raise s.group_error(e, ti, None)
      }
    }
  }
  // From here on all operations are infallible. Previous row arrays have
  // only been read, never used as mutable buffers during composition.
  let mut output_tables = before.output_tables
  let mut output_changes = before.output_changes
  for name, edit in edits {
    if self.tables.get(name) is Some(previous) && !previous.rows.is_empty() {
      output_tables -= 1
      output_changes -= previous.rows.length()
    }
    output_changes += edit.extra_records
    edit.index.commit()
    edit.rows.commit()
    self.tables[name] = { ..edit.table, logical: edit.logical, }
    if !edit.table.rows.is_empty() {
      output_tables += 1
      output_changes += edit.table.rows.length()
    }
  }
  self.format = Some(batch.format)
  self.counts = {
    input_bytes: before.input_bytes + size,
    input_tables: before.input_tables + batch.tables.length(),
    input_cells: before.input_cells + cells,
    input_changes: ordinal,
    output_tables,
    output_changes,
    cancellations,
  }
}

///|
/// Follow a moved row by its current key. Reserve the original key too so
/// the output cannot contain two records with overlapping identities.
fn GroupEdit::add(
  self : GroupEdit,
  table : Table,
  incoming : Change,
  ordinal : Int32,
  table_index : Int32,
  change_index : Int32,
  key : Bytes,
) -> Bool raise SessionError {
  let columns = self.table.columns
  let (id, prior) = match self.index.get(key) {
    Some(found) => (found, self.rows.get(found))
    None => (ordinal, None)
  }
  let mut destination = key
  fn conflict(column : Int32) -> SessionError {
    session_error(
      SequenceConflict,
      table_index~,
      change_index~,
      column_index=column,
    )
  }
  if key_change_column(incoming.op, columns) is Some(col) {
    destination = next_key(table, incoming, columns~)
    if destination != key &&
      self.index.get(destination) is Some(other) &&
      other != id {
      raise conflict(col)
    }
  }
  let mut original = key
  let mut replacement : Op? = None
  let change = match prior {
    None => {
      self.index.put(key, Some(id))
      incoming
    }
    Some(row) => {
      if row.current != key {
        raise conflict(columns[0])
      }
      original = row.original
      if row.replacement is Some(_) {
        self.extra_records -= 1
      }
      replacement = match (row.change.op, incoming.op) {
        (Delete(old), Insert(new)) =>
          if columns.any(i => old[i] != new[i]) {
            Some(row.change.op)
          } else {
            None
          }
        (PatchDelete(keys), Insert(new)) => {
          // A compact P locator does not certify the spelling, type or
          // zero sign of the row it removed, even when it equals new[col].
          let mut replaced = self.schema is Some(s) && s.may_alias(keys)
          for i, col in columns {
            if keys[i] != new[col] {
              replaced = true
              break
            }
          }
          if replaced {
            Some(row.change.op)
          } else {
            None
          }
        }
        (_, Update(..) | PatchUpdate(_)) => row.replacement
        _ => None
      }
      match compose_ops(table.pk, row, incoming.op, replacement is Some(_)) {
        Err(_) => raise conflict(columns[0])
        Ok(None) => {
          self.index.put(key, None)
          if original != key {
            self.index.put(original, None)
          }
          self.rows.put(id, None)
          return true
        }
        Ok(Some(op)) =>
          { op, indirect: row.change.indirect && incoming.indirect, }
      }
    }
  }
  let composed = prior is Some(_)
  if replacement is Some(_) &&
    change.op is Update(new~, ..) &&
    (destination != original || !columns.any(i => new[i] != Undefined)) {
    replacement = None
  }
  if replacement is Some(_) {
    self.extra_records += 1
  }
  if change.op is Delete(_) {
    destination = original
  } else if change.op is Insert(_) {
    original = destination
  }
  if key != destination {
    if key != original {
      self.index.put(key, None)
    }
    self.index.put(destination, Some(id))
  }
  self.rows.put(
    id,
    Some({ original, current: destination, change, composed, replacement, }),
  )
  false
}

///|
/// The second record belongs to this add and provides scratch arrays.
/// A missing result cancels the pair. A malformed sequence is a conflict.
fn compose_ops(
  pk : Bytes,
  first : GroupRow,
  second : Op,
  keep_pair : Bool,
) -> Result[Op?, Unit] {
  match (first.change.op, second) {
    (Insert(a), Update(new=b, ..)) => {
      fill_undefined(b, a)
      Ok(Some(Insert(b)))
    }
    (Insert(a), PatchUpdate(b)) => {
      patch_overlay(pk, a, b)
      Ok(Some(Insert(b)))
    }
    (Insert(_), Delete(_) | PatchDelete(_)) => Ok(None)
    (Update(old=a, new=b), Update(old~, new~)) => {
      restore_old(old, a)
      Ok(
        sparse_update(
          pk,
          old,
          new,
          previous=b,
          previous_is_sparse=first.composed,
        ),
      )
    }
    (Update(old~, ..), Delete(row)) => {
      restore_old(row, old)
      Ok(Some(Delete(row)))
    }
    (Delete(old), Insert(new)) => Ok(sparse_update(pk, old.copy(), new))
    (PatchUpdate(a), PatchUpdate(b)) => {
      patch_overlay(pk, a, b)
      Ok(Some(PatchUpdate(b)))
    }
    (PatchUpdate(_), PatchDelete(_)) =>
      Ok(Some(first.replacement.unwrap_or(second)))
    // SQLite 3.53.4 sessionChangeMerge keeps the entire new record here.
    (PatchDelete(keys), Insert(row)) =>
      // A key-only P UPDATE is rejected by sqlite3changeset_apply.
      if keys == row && !keep_pair {
        Ok(None)
      } else {
        Ok(Some(PatchUpdate(row)))
      }
    _ => Err(())
  }
}

///|
/// P UPDATE supplies locators, never a new primary key. The locator can
/// match numerically without having the original storage class or zero sign.
fn patch_overlay(pk : Bytes, first : Array[Cell], last : Array[Cell]) -> Unit {
  for i, cell in last {
    if pk[i] != 0 || cell == Undefined {
      last[i] = first[i]
    }
  }
}

///|
fn fill_undefined(row : Array[Cell], fallback : Array[Cell]) -> Unit {
  for col, cell in row {
    if cell is Undefined {
      row[col] = fallback[col]
    }
  }
}

///|
fn restore_old(row : Array[Cell], earlier : Array[Cell]) -> Unit {
  for col, cell in earlier {
    if cell != Undefined {
      row[col] = cell
    }
  }
}

///|
/// Only exact stored equality can erase a column. Never remove an old key.
fn sparse_update(
  pk : Bytes,
  old : Array[Cell],
  new : Array[Cell],
  previous? : Array[Cell],
  previous_is_sparse~ : Bool = false,
) -> Op? {
  let mut changed = false
  for col in 0..<new.length() {
    if new[col] is Undefined && previous is Some(values) {
      new[col] = values[col]
      // A composed UPDATE has already removed equal values. Rechecking a
      // large untouched BLOB on every later edit could cost quadratic time.
      if previous_is_sparse {
        if new[col] != Undefined {
          changed = true
        }
        continue
      }
    }
    if new[col] == old[col] {
      new[col] = Undefined
      if pk[col] == 0 {
        old[col] = Undefined
      }
    } else if new[col] != Undefined {
      changed = true
    }
  }
  if changed {
    Some(Update(old~, new~))
  } else {
    None
  }
}
