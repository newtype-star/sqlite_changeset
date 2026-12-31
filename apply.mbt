///|
/// Abort rolls back the batch. Omit skips just this record. Replace is
/// legal only for a stale non-key value or an insert over an existing key.
#derive(Eq, @debug.Debug)
pub(all) enum ApplyAction {
  Omit
  Replace
  Abort
}

///|
pub impl Show for ApplyAction with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// A copy for one callback, indexed in the ORIGINAL input. current is a
/// complete row for Data and KeyConflict and absent for the other kinds.
#derive(Eq, @debug.Debug)
pub struct ApplyConflict {
  kind : ApplyKind
  table_index : Int32
  change_index : Int32
  column_index : Int32?
  incoming : Change
  current : Array[Cell]?
}

///|
pub impl Show for ApplyConflict with fn output(self, logger) {
  logger.write_string(
    "\{self.kind} table[\{self.table_index}] change[\{self.change_index}]",
  )
  if self.column_index is Some(col) {
    logger.write_string(" column[\{col}]")
  }
}

///|
/// Counts are by input record, except conflicts, which counts callback
/// events, and replaced, which is a subset of the successful writes.
#derive(Eq, @debug.Debug)
pub struct ApplyResult {
  snapshot : Snapshot
  inserts : Int32
  updates : Int32
  deletes : Int32
  omitted : Int32
  filtered : Int32
  replaced : Int32
  conflicts : Int32
}

///|
pub impl Show for ApplyResult with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
priv struct ReplayPass {
  strict : Bool
  decide : ((ApplyConflict) -> ApplyAction raise)?
  mut inserts : Int32
  mut updates : Int32
  mut deletes : Int32
  mut omitted : Int32
  mut filtered : Int32
  mut replaced : Int32
  mut conflicts : Int32
}

///|
/// Return true only for a legal forced write. Callers must still validate
/// that write before touching the tree or incrementing replaced.
fn ReplayPass::force(
  self : ReplayPass,
  kind : ApplyKind,
  table_index : Int32,
  change_index : Int32,
  change : Change,
  column_index? : Int32,
  current? : ReadOnlyArray[Cell],
) -> Bool raise ReplayError {
  self.conflicts += 1
  let action : ApplyAction = match self.decide {
    None => Abort
    Some(f) =>
      f({
        kind,
        table_index,
        change_index,
        column_index,
        incoming: change.copy(),
        current: current.map(row => row[:].to_owned()),
      }) catch {
        _ =>
          raise CallbackFailed(
            table_index~,
            change_index=Some(change_index),
            column_index~,
          )
      }
  }
  match action {
    Omit => {
      self.omitted += 1
      false
    }
    Abort => raise Aborted(kind~, table_index~, change_index~, column_index~)
    Replace => {
      if kind != Data && kind != KeyConflict {
        raise InvalidAction(kind~, table_index~, change_index~)
      }
      true
    }
  }
}

///|
/// A rowid alias accepts exactly integral REALs in the open signed range.
/// A directly supplied Int64, including its minimum, is already canonical.
fn as_rowid(value : Cell) -> Int64? {
  match value {
    Integer(n) => Some(n)
    RealBits(bits) => {
      let x = bits.reinterpret_as_double()
      if x > -9223372036854775808.0 &&
        x < 9223372036854775808.0 &&
        x.to_int64().to_double() == x {
        Some(x.to_int64())
      } else {
        None
      }
    }
    _ => None
  }
}

///|
fn ImageSchema::locator(
  self : ImageSchema,
  op : Op,
  ti : Int32,
  ri : Int32,
) -> Array[Cell] raise ReplayError {
  let first = match op {
    Insert(row)
    | Delete(row)
    | PatchDelete(row)
    | PatchUpdate(row)
    | Update(old=row, ..) => row
  }
  if op is Update(..) || op is PatchUpdate(_) {
    let writes = match op {
      Update(new~, ..) => new
      _ => first
    }
    let mut non_key = false
    for col, value in writes {
      if self.pk[col] == 0 && value != Undefined {
        non_key = true
        break
      }
    }
    if !non_key {
      raise KeyOnlyUpdate(
        format=if op is PatchUpdate(_) { Patchset } else { Changeset },
        table_index=ti,
        change_index=ri,
      )
    }
  }
  let compact = op is PatchDelete(_)
  for i, value in first {
    self.check_value(value, ti, ri, if compact { self.columns[i] } else { i })
  }
  // apply_v2's SET list never consumes explicit new key slots.
  if op is Update(new~, ..) {
    for col, value in new {
      if self.pk[col] == 0 {
        self.check_value(value, ti, ri, col)
      }
    }
  }
  first
}

///|
fn ReplayPass::write(
  self : ReplayPass,
  schema : ImageSchema,
  ti : Int32,
  ri : Int32,
  change : Change,
  current : ReadOnlyArray[Cell]?,
  rowid : Int64?,
) -> ReadOnlyArray[Cell]? raise ReplayError {
  let mut forced = false
  let candidate = match change.op {
    Insert(row) => {
      if current is Some(exists) {
        if !self.force(KeyConflict, ti, ri, change, current=exists) {
          return current
        }
        forced = true
      }
      ReadOnlyArray::makei(row.length(), i => {
        if rowid is Some(n) && schema.pk[i] != 0 {
          Integer(n)
        } else {
          row[i]
        }
      })
    }
    op => {
      guard current is Some(found) else {
        ignore(self.force(NotFound, ti, ri, change))
        return None
      }
      if op is (Delete(old) | Update(old~, ..)) {
        for col, value in old {
          if value == Undefined {
            continue
          }
          if self.strict {
            if value != found[col] {
              raise OldMismatch(
                table_index=ti,
                change_index=ri,
                column_index=col,
              )
            }
          } else if schema.pk[col] == 0 &&
            schema.compare_cell(value, found[col], ti, col) != 0 {
            if !self.force(
                Data,
                ti,
                ri,
                change,
                column_index=col,
                current=found,
              ) {
              return current
            }
            forced = true
            break
          }
        }
      }
      match op {
        Update(new=row, ..) | PatchUpdate(row) =>
          ReadOnlyArray::makei(row.length(), i => {
            if schema.pk[i] != 0 || row[i] == Undefined {
              found[i]
            } else {
              row[i]
            }
          })
        _ => {
          self.deletes += 1
          if forced {
            self.replaced += 1
          }
          return None
        }
      }
    }
  }
  if schema.violation(candidate[:]) is Some(col) {
    ignore(self.force(Constraint, ti, ri, change, column_index=col))
    return current
  }
  if forced {
    self.replaced += 1
  }
  if change.op is Insert(_) {
    self.inserts += 1
  } else {
    self.updates += 1
  }
  Some(candidate)
}

///|
fn ReplayPass::group(
  self : ReplayPass,
  target : ImageTable,
  group : Table,
  ti : Int32,
) -> ImageTable raise ReplayError {
  let schema = target.schema
  if first_pk_mismatch(schema.pk, group.pk) is Some(col) {
    raise Invalid(
      session_error(SchemaMismatch, table_index=ti, column_index=col),
    )
  }
  let mut rows = target.rows
  let mut bytes = target.bytes
  for ri, change in group.changes {
    let key = schema.locator(change.op, ti, ri)
    let compact = change.op is PatchDelete(_)
    let mut rowid = None
    if schema.integer_pk {
      let col = schema.columns[0]
      let value = key[if compact { 0 } else { col }]
      if self.strict &&
        !(value is Integer(_)) &&
        !(change.op is PatchUpdate(_) || compact) {
        raise Invalid(
          session_error(
            InvalidKey,
            table_index=ti,
            change_index=ri,
            column_index=col,
          ),
        )
      }
      rowid = as_rowid(value)
      if rowid is None {
        if change.op is Insert(_) {
          raise UnsupportedNumber(
            table_index=ti,
            change_index=ri,
            column_index=col,
          )
        }
        ignore(self.force(NotFound, ti, ri, change))
        continue
      }
    }
    rows = rows.edit(
      row => schema.compare_key(key, row[:], ti, compact~),
      current => {
        let next = self.write(schema, ti, ri, change, current, rowid)
        if current is Some(before) {
          bytes -= image_row_bytes(before[:])
        }
        if next is Some(after) {
          bytes += image_row_bytes(after[:])
        }
        next
      },
      ambiguous?=schema.ambiguity(ti),
    )
  }
  { schema, rows, bytes, }
}

///|
/// Commit a private set of roots. Temporary size is bounded by the original
/// image plus the validated writes, so a batch may insert before deleting.
fn Snapshot::commit(
  self : Snapshot,
  state : Array[ImageTable],
  groups? : Array[Int32],
  pending~ : Bool = false,
) -> Snapshot raise ReplayError {
  let mut rows = 0L
  let mut cells = 0L
  let mut bytes = 0L
  for i, t in state {
    if !physical_equal(t.rows, self.state[i].rows) {
      // Replay reports the last group that changed this root. A merged
      // preview has no single input log and uses canonical table order.
      let ti = if groups is Some(indices) { indices[i] } else { i }
      t.schema.check_order(t.rows, ti)
    }
    let n = t.rows.size().to_int64()
    rows += n
    cells += n * t.schema.pk.length().to_int64()
    bytes += t.bytes
  }
  if pending {
    // Every displayed cell comes from B, L or R. Give only this provisional
    // view enough space to represent itself. A new decision restarts at B.
    return {
      ..self,
      state: ReadOnlyArray::from_array(state),
      quota: self.quota.including(rows, cells, bytes),
    }
  }
  self.quota.check(rows, cells, bytes)
  { ..self, state: ReadOnlyArray::from_array(state), }
}

///|
/// Only called with a validated, detached batch. An empty group neither
/// opens a filter segment nor terminates the current one.
fn Snapshot::replay(
  self : Snapshot,
  batch : Batch,
  strict~ : Bool,
  filter? : (Bytes) -> Bool raise,
  on_conflict? : (ApplyConflict) -> ApplyAction raise,
) -> ApplyResult raise ReplayError {
  let pass : ReplayPass = {
    strict,
    decide: on_conflict,
    inserts: 0,
    updates: 0,
    deletes: 0,
    omitted: 0,
    filtered: 0,
    replaced: 0,
    conflicts: 0,
  }
  let state = self.state[:].to_owned()
  let groups = Array::make(state.length(), 0)
  let mut last = None
  let mut selected = true
  for ti, group in batch.tables {
    if group.changes.is_empty() {
      continue
    }
    let name = fold_name(group.raw_name)
    if last != Some(name) {
      last = Some(name)
      if filter is Some(f) {
        selected = f(group.raw_name) catch {
          _ =>
            raise CallbackFailed(
              table_index=ti,
              change_index=None,
              column_index=None,
            )
        }
      }
    }
    if !selected {
      pass.filtered += group.changes.length()
      continue
    }
    guard self.by_name.get(name) is Some(i) else {
      raise Invalid(session_error(SchemaMismatch, table_index=ti))
    }
    let previous = state[i].rows
    state[i] = pass.group(state[i], group, ti)
    if !physical_equal(state[i].rows, previous) {
      groups[i] = ti
    }
  }
  {
    snapshot: self.commit(state, groups~),
    inserts: pass.inserts,
    updates: pass.updates,
    deletes: pass.deletes,
    omitted: pass.omitted,
    filtered: pass.filtered,
    replaced: pass.replaced,
    conflicts: pass.conflicts,
  }
}

///|
/// Apply the batch in wire order or fail without publishing any edits.
/// The optional limits cover the entire input (including filtered groups).
/// The snapshot's own quotas govern the committed state. Missing conflict
/// handlers abort. User callback side effects cannot be rolled back.
#as_free_fn
pub fn Snapshot::apply(
  self : Snapshot,
  batch : Batch,
  filter? : (Bytes) -> Bool raise,
  on_conflict? : (ApplyConflict) -> ApplyAction raise,
  limits~ : Limits = Limits::default(),
) -> ApplyResult raise ReplayError {
  ignore(validate_batch(batch, limits)) catch {
    e => raise Invalid(e)
  }
  self.replay(batch.detach(), strict=false, filter?, on_conflict?)
}
