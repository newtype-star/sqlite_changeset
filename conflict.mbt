///|
/// Preferences only select competing writes based on the same original row.
/// Schema and baseline contradictions always prevent a merge.
#derive(Eq, @debug.Debug)
pub(all) enum ConflictPolicy {
  AbortOnConflict
  PreferLocal
  PreferRemote
}

///|
/// The first operation is local. UpdateUpdateColumn and
/// ConvergentUpdateColumn describe a single column. DisjointUpdateAutoMerged
/// describes two nonempty updates whose write masks do not intersect.
#derive(Eq, @debug.Debug)
pub(all) enum ConflictKind {
  InsertInsert
  UpdateDelete
  DeleteUpdate
  UpdateUpdateColumn
  SchemaMismatch
  BaselineMismatch
  InsertUpdate
  UpdateInsert
  InsertDelete
  DeleteInsert
  DisjointUpdateAutoMerged
  ConvergentDelete
  IdenticalInsert
  ConvergentUpdateColumn
}

///|
/// Locations in each branch's Changegroup output, indexed from zero.
/// Schema differences have no row. Row-wide decisions have no column.
/// This record contains no table names, keys, or cell values.
#derive(Eq, @debug.Debug)
pub struct Conflict {
  kind : ConflictKind
  local_table_index : Int32
  remote_table_index : Int32
  local_change_index : Int32?
  remote_change_index : Int32?
  column_index : Int32?
}

///|
/// Policy decisions remain in conflicts. Only automatic decisions are
/// listed in resolved. Rows unique to one branch need no decision.
#derive(Eq, @debug.Debug)
pub struct ConflictReport {
  conflicts : Array[Conflict]
  resolved : Array[Conflict]
}

///|
/// Apply batch once to the common starting database.
#derive(Eq, @debug.Debug)
pub struct MergeResult {
  batch : Batch
  report : ConflictReport
}

///|
pub impl Show for ConflictPolicy with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub impl Show for ConflictKind with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub impl Show for Conflict with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub impl Show for ConflictReport with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Show is safe to include with the report. The complete payload is
/// available through the batch field and the structural Debug instance.
pub impl Show for MergeResult with fn output(self, logger) {
  logger.write_string(
    "MergeResult(tables=\{self.batch.tables.length()}, report=\{self.report})",
  )
}

///|
fn ConflictReport::note(
  self : ConflictReport,
  kind : ConflictKind,
  tables : (Int32, Int32),
  rows? : (Int32, Int32),
  column? : Int32,
) -> Unit {
  let item : Conflict = {
    kind,
    local_table_index: tables.0,
    remote_table_index: tables.1,
    local_change_index: rows.map(pair => pair.0),
    remote_change_index: rows.map(pair => pair.1),
    column_index: column,
  }
  match kind {
    IdenticalInsert
    | ConvergentDelete
    | ConvergentUpdateColumn
    | DisjointUpdateAutoMerged => self.resolved.push(item)
    _ => self.conflicts.push(item)
  }
}

///|
/// A missing old image is never evidence of an incompatible baseline.
/// In particular, P only supplies the identity and the writes.
fn branch_old_image(op : Op) -> Array[Cell]? {
  match op {
    Update(old~, ..) | Delete(old) => Some(old)
    _ => None
  }
}

///|
/// The original primary key already matched by numeric/BINARY identity.
/// Compare the remaining original values by exact storage class and bits.
fn ConflictReport::check_baseline(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  pk : Bytes,
  lhs : Op,
  rhs : Op,
) -> Bool {
  guard branch_old_image(lhs) is Some(a) else { return true }
  guard branch_old_image(rhs) is Some(b) else { return true }
  let mut compatible = true
  for i, flag in pk {
    if flag == 0 && a[i] != Undefined && b[i] != Undefined && a[i] != b[i] {
      self.note(BaselineMismatch, tables, rows~, column=i)
      compatible = false
    }
  }
  compatible
}

///|
/// Overlay the write masks. In P the key identifies the row. In T an
/// explicitly provided new key is a write, including NOCASE spelling edits.
fn ConflictReport::merge_writes(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  pk : Bytes,
  lhs : Array[Cell],
  rhs : Array[Cell],
  patch~ : Bool,
  left_replaced~ : Bool = false,
  right_replaced~ : Bool = false,
  policy~ : ConflictPolicy,
) -> Array[Cell] {
  let values = lhs.copy()
  let mut left = false
  let mut right = false
  let mut overlap = false
  for i, flag in pk {
    if patch && flag != 0 && !(left_replaced && right_replaced) {
      if right_replaced {
        values[i] = rhs[i]
      }
      continue
    }
    if lhs[i] != Undefined {
      left = true
    }
    if rhs[i] == Undefined {
      continue
    }
    right = true
    if lhs[i] == Undefined {
      values[i] = rhs[i]
      continue
    }
    overlap = true
    if lhs[i] == rhs[i] {
      self.note(ConvergentUpdateColumn, tables, rows~, column=i)
    } else {
      self.note(UpdateUpdateColumn, tables, rows~, column=i)
      if policy == PreferRemote {
        values[i] = rhs[i]
      }
    }
  }
  if left && right && !overlap {
    self.note(DisjointUpdateAutoMerged, tables, rows~)
  }
  values
}

///|
fn ConflictReport::merge_row(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  pk : Bytes,
  left : GroupRow,
  right : GroupRow,
  policy~ : ConflictPolicy,
) -> Change {
  let lhs = left.change
  let rhs = right.change
  if !self.check_baseline(
      tables,
      rows,
      pk,
      left.replacement.unwrap_or(lhs.op),
      right.replacement.unwrap_or(rhs.op),
    ) {
    return lhs
  }
  let indirect = lhs.indirect && rhs.indirect
  let conflict = match (lhs.op, rhs.op) {
    (Insert(a), Insert(b)) =>
      if a == b {
        self.note(IdenticalInsert, tables, rows~)
        return { ..lhs, indirect, }
      } else {
        ConflictKind::InsertInsert
      }
    (Delete(_), Delete(_)) | (PatchDelete(_), PatchDelete(_)) => {
      self.note(ConvergentDelete, tables, rows~)
      return { ..lhs, indirect, }
    }
    (Update(old=a, new=x), Update(old=b, new=y)) => {
      let old = a.copy()
      for i, cell in old {
        if cell == Undefined {
          old[i] = b[i]
        }
      }
      let new = self.merge_writes(tables, rows, pk, x, y, patch=false, policy~)
      return { indirect, op: Update(old~, new~), }
    }
    (PatchUpdate(x), PatchUpdate(y)) => {
      let new = self.merge_writes(
        tables,
        rows,
        pk,
        x,
        y,
        patch=true,
        left_replaced=left.replacement is Some(_),
        right_replaced=right.replacement is Some(_),
        policy~,
      )
      return { indirect, op: PatchUpdate(new), }
    }
    (Insert(_), Update(..)) | (Insert(_), PatchUpdate(_)) => InsertUpdate
    (Update(..), Insert(_)) | (PatchUpdate(_), Insert(_)) => UpdateInsert
    (Insert(_), Delete(_)) | (Insert(_), PatchDelete(_)) => InsertDelete
    (Delete(_), Insert(_)) | (PatchDelete(_), Insert(_)) => DeleteInsert
    (Delete(_), Update(..)) | (PatchDelete(_), PatchUpdate(_)) => DeleteUpdate
    (Update(..), Delete(_)) | (PatchUpdate(_), PatchDelete(_)) => UpdateDelete
    // Mixed-format operation pairs are excluded by validation.
    _ => BaselineMismatch
  }
  self.note(conflict, tables, rows~)
  if policy == PreferRemote {
    rhs
  } else {
    lhs
  }
}

///|
priv struct BranchEntry {
  position : Int32
  row : GroupRow
}

///|
priv enum BranchRows {
  LocalOnly(BranchEntry)
  RemoteOnly(BranchEntry)
  BothBranches(BranchEntry, BranchEntry)
}

///|
/// A composite key assembled from non-overlapping writes can be new to
/// both branches. Check the final spelling against every original identity
/// and all previously computed targets before returning a candidate.
fn ConflictReport::check_target(
  self : ConflictReport,
  tables : (Int32, Int32),
  owners : Map[Bytes, BranchRows],
  original : Bytes,
  table : Table,
  change : Change,
  columns~ : Array[Int32],
) -> Unit {
  guard change.op is Update(new~, ..) else { return }
  for col in columns {
    if new[col] == Undefined {
      continue
    }
    let target = next_key(table, change, columns~)
    if target != original {
      let source = owners.at(original)
      if owners.get(target) is Some(other) {
        let rows = match (source, other) {
          (LocalOnly(l) | BothBranches(l, _), RemoteOnly(r) | BothBranches(_, r)
          )
          | (RemoteOnly(r), LocalOnly(l) | BothBranches(l, _))
          | (BothBranches(_, r), LocalOnly(l)) => Some((l.position, r.position))
          _ => None
        }
        self.note(BaselineMismatch, tables, rows?, column=col)
      } else {
        owners[target] = source
      }
    }
    break
  }
}

///|
/// Visit normalized local rows in order, followed by remote-only rows.
/// Keying P deletes uses just the compact key even on a very wide table.
fn ConflictReport::merge_table(
  self : ConflictReport,
  tables : (Int32, Int32),
  lhs : GroupTable,
  rhs : GroupTable,
  policy~ : ConflictPolicy,
) -> Table {
  if lhs.pk != rhs.pk {
    let mut col = 0
    while col < lhs.pk.length() &&
          col < rhs.pk.length() &&
          lhs.pk[col] == rhs.pk[col] {
      col += 1
    }
    self.note(SchemaMismatch, tables, column=col)
    return lhs.materialize(copy_rows=false)
  }
  let table : Table = { raw_name: lhs.raw_name, pk: lhs.pk, changes: [], }
  let owners : Map[Bytes, BranchRows] = Map([])
  let order = []
  let mut position = 0
  for _, row in lhs.rows {
    owners[row.original] = LocalOnly({ position, row, })
    order.push(row.original)
    position += if row.replacement is Some(_) { 2 } else { 1 }
  }
  position = 0
  for _, row in rhs.rows {
    let entry = { position, row, }
    if owners.get(row.original) is Some(LocalOnly(first)) {
      owners[row.original] = BothBranches(first, entry)
    } else {
      owners[row.original] = RemoteOnly(entry)
      order.push(row.original)
    }
    position += if row.replacement is Some(_) { 2 } else { 1 }
  }
  for key in order {
    let (change, original) = match owners.at(key) {
      BothBranches(a, b) => {
        let result = self.merge_row(
          tables,
          (a.position, b.position),
          lhs.pk,
          a.row,
          b.row,
          policy~,
        )
        let deletion = match a.row.replacement {
          Some(_) as old => old
          None => b.row.replacement
        }
        (result, deletion)
      }
      LocalOnly(entry) | RemoteOnly(entry) =>
        (entry.row.change, entry.row.replacement)
    }
    self.check_target(tables, owners, key, table, change, columns=lhs.columns)
    append_change(table.changes, change, original, copy_rows=false)
  }
  table
}

///|
/// Account for the original, pre-cancellation input on both branches.
/// Changegroup supplies validated, isolated copies of the normalized rows.
fn compare_branches(
  lhs : Batch,
  rhs : Batch,
  policy~ : ConflictPolicy,
  limits~ : Limits,
) -> MergeResult raise SessionError {
  if lhs.format != rhs.format {
    raise session_error(FormatMismatch)
  }
  let left_group = Changegroup::new(limits~)
  left_group.add_batch(lhs)
  let right_group = Changegroup::new(limits=left_group.remaining())
  right_group.add_batch(rhs)
  let left = left_group.live_tables()
  let right = right_group.live_tables()
  let report : ConflictReport = { conflicts: [], resolved: [], }
  let unseen : Map[Bytes, Int32] = Map([])
  for j, table in right {
    unseen[fold_name(table.raw_name)] = j
  }
  let tables = []
  for i, table in left {
    if unseen.remove_and_get(fold_name(table.raw_name)) is Some(j) {
      tables.push(report.merge_table((i, j), table, right[j], policy~))
    } else {
      tables.push(table.materialize(copy_rows=false))
    }
  }
  for table in right {
    if unseen.contains(fold_name(table.raw_name)) {
      tables.push(table.materialize(copy_rows=false))
    }
  }
  { batch: Batch::new(lhs.format, tables), report, }
}

///|
/// Compare normalized local and remote logs from a common starting database.
/// Both logs must use the same format and share one cumulative input budget.
/// Contradictory supplied old values are reported. Missing old values in a
/// patchset cannot be checked. Custom text collations are not inferred.
pub fn analyze_conflicts(
  lhs : Batch,
  rhs : Batch,
  limits~ : Limits = Limits::default(),
) -> ConflictReport raise SessionError {
  compare_branches(lhs, rhs, policy=AbortOnConflict, limits~).report
}

///|
/// Produce a single log relative to the common starting database. A policy
/// can pick one insert, resolve update versus delete, or select disputed
/// columns of two updates. All independent writes survive. A schema or
/// baseline contradiction fails the whole operation under every policy.
/// Error locations refer to the normalized local side of a conflict.
pub fn merge_three_way(
  lhs : Batch,
  rhs : Batch,
  policy~ : ConflictPolicy,
  limits~ : Limits = Limits::default(),
) -> MergeResult raise SessionError {
  let result = compare_branches(lhs, rhs, policy~, limits~)
  for event in result.report.conflicts {
    match event.kind {
      InsertInsert | UpdateDelete | DeleteUpdate | UpdateUpdateColumn =>
        if policy != AbortOnConflict {
          continue
        }
      _ => ()
    }
    raise session_error(
      if event.kind == SchemaMismatch {
        SchemaMismatch
      } else {
        MergeConflict
      },
      table_index=event.local_table_index,
      change_index?=event.local_change_index,
      column_index?=event.column_index,
    )
  }
  result
}
