///|
/// Select an entire row, a complete key tuple or one non-key value.
/// Pending displays the corresponding baseline value without authorizing
/// an export. A missing row is a value for row-wide decisions.
#derive(Eq, @debug.Debug)
pub(all) enum Decision {
  Local
  Remote
  KeepBase
  Pending
}

///|
pub impl Show for Decision with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// The report indexes the two net T diffs, not the input logs. A replacement
/// is located at its DELETE. from_base is present exactly when pending is
/// zero, and belongs on the unchanged base. Use replica.diff(preview) for
/// each edited replica after all decisions have been made.
#derive(Eq, @debug.Debug)
pub struct Reconciliation {
  local_state : Snapshot
  remote_state : Snapshot
  local_diff : Batch
  remote_diff : Batch
  preview : Snapshot
  report : ConflictReport
  pending : Int32
  from_base : Batch?
}

///|
pub impl Show for Reconciliation with fn output(self, logger) {
  logger.write_string(
    "Reconciliation(pending=\{self.pending}, conflicts=\{self.report.conflicts.length()}, resolved=\{self.report.resolved.length()})",
  )
}

///|
/// A non-empty difference, recorded at the moment the first corresponding
/// wire record is emitted. Row references point into the immutable images.
priv struct NetEdit {
  group : Int32
  change : Int32
  before : ReadOnlyArray[Cell]?
  after : ReadOnlyArray[Cell]?
}

///|
fn NetEdit::key(self : NetEdit) -> ReadOnlyArray[Cell] {
  match self.before {
    Some(row) => row
    None => self.after.unwrap()
  }
}

///|
priv struct Decisions {
  callback : ((Bytes, Conflict) -> Decision raise)?
  report : ConflictReport
  mut pending : Int32
}

///|
fn Decisions::choose(
  self : Decisions,
  name : Bytes,
  kind : ConflictKind,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  column? : Int32,
) -> Decision raise ReplayError {
  let i = self.report.conflicts.length()
  self.report.note(kind, tables, rows~, column?)
  let decision : Decision = match self.callback {
    None => Pending
    Some(f) =>
      f(name, self.report.conflicts[i]) catch {
        _ =>
          raise CallbackFailed(
            table_index=tables.0,
            change_index=Some(rows.0),
            column_index=column,
          )
      }
  }
  if decision == Pending {
    self.pending += 1
  }
  decision
}

///|
fn[T] Decision::pick(self : Decision, base : T, left : T, right : T) -> T {
  match self {
    Local => left
    Remote => right
    KeepBase | Pending => base
  }
}

///|
/// A composite key has ONE write mask, even if each side changed a
/// different component. Distrust fingerprints: use the exact Cell values
/// and issue at most one decision, at the first differing physical column.
fn Decisions::combine(
  self : Decisions,
  schema : ImageSchema,
  base : ReadOnlyArray[Cell],
  left : ReadOnlyArray[Cell],
  right : ReadOnlyArray[Cell],
  tables : (Int32, Int32),
  rows : (Int32, Int32),
) -> ReadOnlyArray[Cell] raise ReplayError {
  let keys = schema.columns
  let lk = keys.any(i => left[i] != base[i])
  let rk = keys.any(i => right[i] != base[i])
  let same_keys = lk && rk && keys.all(i => left[i] == right[i])
  let mut overlap = lk && rk
  let mut key_done = false
  let merged = base[:].to_owned()
  for col, flag in schema.pk {
    if flag != 0 {
      if key_done || (!lk && !rk) {
        continue
      }
      let source = if lk && rk {
        if same_keys {
          if left[col] == base[col] {
            continue
          }
          self.report.note(ConvergentUpdateColumn, tables, rows~, column=col)
          left
        } else {
          if left[col] == right[col] {
            continue
          }
          self
          .choose(schema.raw_name, UpdateUpdateColumn, tables, rows, column=col)
          .pick(base, left, right)
        }
      } else if lk {
        left
      } else {
        right
      }
      for i in keys {
        merged[i] = source[i]
      }
      key_done = true
    } else if left[col] == base[col] {
      merged[col] = right[col]
    } else if right[col] == base[col] {
      merged[col] = left[col]
    } else {
      overlap = true
      if left[col] == right[col] {
        self.report.note(ConvergentUpdateColumn, tables, rows~, column=col)
        merged[col] = left[col]
      } else {
        merged[col] = self
          .choose(schema.raw_name, UpdateUpdateColumn, tables, rows, column=col)
          .pick(base[col], left[col], right[col])
      }
    }
  }
  if !overlap || lk != rk {
    self.report.note(DisjointUpdateAutoMerged, tables, rows~)
  }
  ReadOnlyArray::from_array(merged)
}

///|
fn Decisions::both(
  self : Decisions,
  schema : ImageSchema,
  left : NetEdit,
  right : NetEdit,
) -> ReadOnlyArray[Cell]? raise ReplayError {
  let tables = (left.group, right.group)
  let rows = (left.change, right.change)
  let kind : ConflictKind = match (left.after, right.after) {
    (None, None) => {
      self.report.note(ConvergentDelete, tables, rows~)
      return None
    }
    (Some(_), None) => UpdateDelete
    (None, Some(_)) => DeleteUpdate
    (Some(a), Some(b)) => {
      if left.before is Some(base) {
        return Some(self.combine(schema, base, a, b, tables, rows))
      }
      if a == b {
        self.report.note(IdenticalInsert, tables, rows~)
        return left.after
      }
      InsertInsert
    }
  }
  self
  .choose(schema.raw_name, kind, tables, rows)
  .pick(left.before, left.after, right.after)
}

///|
/// The local root already contains all left-only changes. Merge the two
/// sorted, sparse streams and copy a path only for a changed choice.
fn Decisions::table(
  self : Decisions,
  left_state : ImageTable,
  remote : ImageTable,
  ti : Int32,
  lhs : Array[NetEdit],
  rhs : Array[NetEdit],
) -> ImageTable raise ReplayError {
  if lhs.is_empty() {
    return remote
  }
  if rhs.is_empty() {
    return left_state
  }
  let schema = left_state.schema
  // Each branch was checked against the base. Check their union before
  // any choice can hide a bridging key or a cycle in the merged order.
  if schema.custom_key is Some(_) {
    left_state.differences(remote, ti, (_, _) => ())
  }
  let mut rows = left_state.rows
  let mut bytes = left_state.bytes
  let mut i = 0
  for right in rhs {
    let key = right.key()
    let mut chosen = right.after
    let mut prior = right.before
    while i < lhs.length() {
      let left = lhs[i]
      let d = schema.compare_key(left.key()[:], key[:], ti)
      if d > 0 {
        break
      }
      i += 1
      if d == 0 {
        chosen = self.both(schema, left, right)
        prior = left.after
        break
      }
    }
    if chosen != prior {
      rows = rows.edit(
        row => schema.compare_key(key[:], row[:], ti),
        current => {
          // The tree search must agree with the merge cursor, even if a
          // callback changed the ordering after the cross-branch audit.
          if current != prior {
            raise InvalidCollation(
              table_index=ti,
              column_index=schema.suspect_column(
                current.unwrap_or(key),
                prior.unwrap_or(key),
              ),
            )
          }
          if current is Some(old) {
            bytes -= image_row_bytes(old[:])
          }
          if chosen is Some(row) {
            bytes += image_row_bytes(row[:])
          }
          chosen
        },
        ambiguous?=schema.ambiguity(ti),
      )
    }
  }
  { schema, rows, bytes, }
}

///|
fn branch_validation(err : SessionError, remote : Bool) -> ReplayError {
  match err.code() {
    InvalidLimits(_) | LimitExceeded(_, _, _) => Invalid(err)
    _ => OnBranch(remote~, cause=Invalid(err))
  }
}

///|
/// Strictly replay both same-format inputs from the common baseline.
/// T asserts storage-exact old values, P has only logical key locators.
/// decide receives the raw table name and coordinates in the net T diffs.
/// A pending preview can carry wider quotas for display only. Do not use
/// it as a baseline or diff target until all choices fit the original
/// quotas and from_base is present.
pub fn Snapshot::reconcile(
  self : Snapshot,
  lhs : Batch,
  rhs : Batch,
  decide? : (Bytes, Conflict) -> Decision raise,
  limits~ : Limits = Limits::default(),
) -> Reconciliation raise ReplayError {
  if lhs.format != rhs.format {
    raise Invalid(session_error(FormatMismatch))
  }
  let (prior_bytes, prior_cells) = validate_batch(lhs, limits) catch {
    e => raise branch_validation(e, false)
  }
  ignore(
    validate_batch(
      rhs,
      limits,
      prior_bytes~,
      prior_cells~,
      prior_tables=lhs.tables.length(),
    ),
  ) catch {
    e => raise branch_validation(e, true)
  }
  let left = lhs.detach()
  let right = rhs.detach()
  let local_state = self.replay(left, strict=true).snapshot catch {
      e => raise OnBranch(remote=false, cause=e)
    }
  let remote_state = self.replay(right, strict=true).snapshot catch {
      e => raise OnBranch(remote=true, cause=e)
    }
  let budget = DeltaBudget::new(limits)
  let l = Array::makei(self.state.length(), _ => [])
  let r = Array::makei(self.state.length(), _ => [])
  let local_diff = self.delta(local_state, Changeset, budget, net=l)
  let remote_diff = self.delta(remote_state, Changeset, budget, net=r)
  let actions : Decisions = {
    callback: decide,
    report: { conflicts: [], resolved: [], },
    pending: 0,
  }
  let state = Array::makei(self.state.length(), i => {
    actions.table(local_state.state[i], remote_state.state[i], i, l[i], r[i])
  })
  let pending = actions.pending
  let preview = self.commit(state, pending=pending > 0)
  let from_base = if pending == 0 {
    Some(self.diff(preview, format=lhs.format, limits~))
  } else {
    None
  }
  {
    local_state,
    remote_state,
    local_diff,
    remote_diff,
    preview,
    report: actions.report,
    pending,
    from_base,
  }
}
