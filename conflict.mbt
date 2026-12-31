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
/// Snapshot reconciliation also records it once for a one-sided key
/// representation change paired with a non-key edit on the other side,
/// even when the non-key edits conflict or converge.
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
/// Numeric key identity only locates a row. Supplied old values must
/// match by storage class and bits, including each component of the key.
/// Patch deletes, including the first half of a replacement, carry old keys.
fn ConflictReport::check_baseline(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  columns : Array[Int32],
  left : GroupRow,
  right : GroupRow,
) -> Bool {
  let (a, b, compact) = match
    (
      left.replacement.unwrap_or(left.change.op),
      right.replacement.unwrap_or(right.change.op),
    ) {
    (Update(old=a, ..) | Delete(a), Update(old=b, ..) | Delete(b)) =>
      (a, b, false)
    (PatchDelete(a), PatchDelete(b)) => (a, b, true)
    _ => return true
  }
  let mut compatible = true
  for i, cell in a {
    if cell != Undefined && b[i] != Undefined && cell != b[i] {
      self.note(
        BaselineMismatch,
        tables,
        rows~,
        column=if compact { columns[i] } else { i },
      )
      compatible = false
    }
  }
  compatible
}

///|
/// The normalized rows are private copies. Reuse the local write array.
/// Ordinary patch keys only locate the row. For two replacements the
/// compact old keys tell us which components each side actually wrote.
fn ConflictReport::merge_writes(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  pk : Bytes,
  lhs : Array[Cell],
  rhs : Array[Cell],
  patch? : (Op?, Op?),
  policy~ : ConflictPolicy,
) -> Unit {
  let mut left = false
  let mut right = false
  let mut overlap = false
  let mut k = 0
  for i, flag in pk {
    let mut missing = Cell::Undefined
    if flag != 0 && patch is Some(pair) {
      match pair {
        (Some(PatchDelete(keys)), Some(_)) => {
          missing = keys[k]
          k += 1
        }
        (_, Some(_)) => {
          lhs[i] = rhs[i]
          continue
        }
        _ => continue
      }
    }
    if lhs[i] != missing {
      left = true
    }
    if rhs[i] == missing {
      continue
    }
    right = true
    if lhs[i] == missing {
      lhs[i] = rhs[i]
      continue
    }
    overlap = true
    if lhs[i] == rhs[i] {
      self.note(ConvergentUpdateColumn, tables, rows~, column=i)
    } else {
      self.note(UpdateUpdateColumn, tables, rows~, column=i)
      if policy == PreferRemote {
        lhs[i] = rhs[i]
      }
    }
  }
  if left && right && !overlap {
    self.note(DisjointUpdateAutoMerged, tables, rows~)
  }
}

///|
/// A rejected row has no target to reserve. A preference can choose a
/// whole row only for competing inserts or an update versus a delete.
fn ConflictReport::merge_row(
  self : ConflictReport,
  tables : (Int32, Int32),
  rows : (Int32, Int32),
  table : GroupTable,
  left : GroupRow,
  right : GroupRow,
  policy~ : ConflictPolicy,
) -> (Change, Op?)? {
  if !self.check_baseline(tables, rows, table.columns, left, right) {
    return None
  }
  let lhs = left.change
  let rhs = right.change
  let indirect = lhs.indirect && rhs.indirect
  let winner = if policy == PreferRemote { right } else { left }
  let deletion = match (left.replacement, right.replacement) {
    (None, r) => r
    (l, None) => l
    _ => winner.replacement
  }
  let conflict = match (lhs.op, rhs.op) {
    (Insert(a), Insert(b)) =>
      if a == b {
        self.note(IdenticalInsert, tables, rows~)
        return Some(({ ..lhs, indirect, }, None))
      } else {
        ConflictKind::InsertInsert
      }
    (Delete(_), Delete(_)) | (PatchDelete(_), PatchDelete(_)) => {
      self.note(ConvergentDelete, tables, rows~)
      return Some(({ ..lhs, indirect, }, None))
    }
    (Update(old=a, new=x), Update(old=b, new=y)) => {
      fill_undefined(a, b)
      self.merge_writes(tables, rows, table.pk, x, y, policy~)
      // A competing explicit key may have won back the original spelling.
      if deletion is Some(Delete(before)) {
        for col in table.columns {
          if x[col] == before[col] {
            x[col] = Undefined
          }
        }
        if !table.columns.any(i => x[i] != Undefined) {
          if !x.any(cell => cell != Undefined) {
            return None
          }
          return Some(({ ..lhs, indirect, }, None))
        }
      }
      return Some(({ ..lhs, indirect, }, deletion))
    }
    (PatchUpdate(x), PatchUpdate(y)) => {
      self.merge_writes(
        tables,
        rows,
        table.pk,
        x,
        y,
        patch=(left.replacement, right.replacement),
        policy~,
      )
      return Some(({ ..lhs, indirect, }, deletion))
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
  // Keep both possible moves visible to the preflight. An update versus
  // a delete reserves its new key only under the update's preference.
  match conflict {
    InsertInsert | UpdateDelete | DeleteUpdate =>
      Some((winner.change, winner.replacement))
    _ => None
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
/// Each move reserves a new logical key. For an unresolved key write,
/// reserve neither preference's destination. Only two blocked choices
/// prove an unavoidable collision in the policy-independent report.
priv struct KeyMove {
  source : Bytes
  target : Bytes
  column : Int32
  alternative : Bytes?
}

///|
fn key_move(
  source : Bytes,
  change : Change,
  entries : BranchRows,
  table : Table,
  columns : Array[Int32],
  policy : ConflictPolicy,
) -> KeyMove? {
  let column = key_change_column(change.op, columns)
  let target = if column is Some(_) {
    next_key(table, change, columns~)
  } else {
    source
  }
  if policy == AbortOnConflict && entries is BothBranches(_, b) {
    let other = match (change.op, b.row.change.op) {
      (Update(..), Delete(_)) | (Delete(_), Update(..)) => Some(b.row.change)
      (Update(new~, ..), Update(old~, new=remote)) if column is Some(_) &&
        columns.any(i => {
          remote[i] != Undefined && new[i].compare_storage(remote[i]) != 0
        }) => {
        let writes = remote.mapi((i, cell) => {
          match cell {
            Undefined => new[i]
            _ => cell
          }
        })
        Some({ ..b.row.change, op: Update(old~, new=writes), })
      }
      _ => None
    }
    if other is Some(row) {
      let alt = next_key(table, row, columns~)
      if alt != target {
        let col = match (column, key_change_column(row.op, columns)) {
          (Some(i), Some(j)) => i.min(j)
          (Some(i), None) | (None, Some(i)) => i
          (None, None) => columns[0]
        }
        return Some({ source, target, column: col, alternative: Some(alt), })
      }
    }
  }
  guard column is Some(i) && target != source else { return None }
  Some({ source, target, column: i, alternative: None, })
}

///|
/// The first source can claim a free target unless another move with
/// a different alternative also needs it under the same preference.
priv struct Contenders {
  first : Int32
  mut partner : Bytes?
}

///|
fn ConflictReport::check_target(
  self : ConflictReport,
  tables : (Int32, Int32),
  owners : Map[Bytes, BranchRows],
  claim : KeyMove,
  blocker? : Bytes,
) -> Unit {
  let source = owners.at(claim.source)
  let other = match owners.get(claim.target) {
    Some(entry) => entry
    None => {
      owners[claim.target] = source
      guard blocker is Some(key) else { return }
      owners.at(key)
    }
  }
  let rows = match (source, other) {
    (BothBranches(l, r), BothBranches(_, _)) => (l.position, r.position)
    (LocalOnly(l) | BothBranches(l, _), RemoteOnly(r) | BothBranches(_, r))
    | (RemoteOnly(r), LocalOnly(l) | BothBranches(l, _))
    | (BothBranches(_, r), LocalOnly(l)) => (l.position, r.position)
    // A single normalized branch cannot collide with itself.
    _ => return
  }
  self.note(BaselineMismatch, tables, rows~, column=claim.column)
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
  materialize~ : Bool,
) -> Table {
  let table : Table = { raw_name: lhs.raw_name, pk: lhs.pk, changes: [], }
  if first_pk_mismatch(lhs.pk, rhs.pk) is Some(col) {
    self.note(SchemaMismatch, tables, column=col)
    return table
  }
  let owners : Map[Bytes, BranchRows] = Map([])
  let mut position = 0
  for _, row in lhs.rows {
    owners[row.original] = LocalOnly({ position, row, })
    position += if row.replacement is Some(_) { 2 } else { 1 }
  }
  position = 0
  for _, row in rhs.rows {
    let entry = { position, row, }
    owners[row.original] = match owners.get(row.original) {
      Some(LocalOnly(first)) => BothBranches(first, entry)
      _ => RemoteOnly(entry)
    }
    position += if row.replacement is Some(_) { 2 } else { 1 }
  }
  let moves = []
  for key, entries in owners {
    let (change, deletion) = match entries {
      BothBranches(a, b) => {
        guard self.merge_row(
            tables,
            (a.position, b.position),
            lhs,
            a.row,
            b.row,
            policy~,
          )
          is Some(result) else {
          continue
        }
        result
      }
      LocalOnly(entry) | RemoteOnly(entry) =>
        (entry.row.change, entry.row.replacement)
    }
    let claim = key_move(key, change, entries, table, lhs.columns, policy)
    if claim is Some(item) {
      moves.push(item)
    }
    if materialize {
      let replacement = if claim is None { deletion } else { None }
      append_change(table.changes, change, replacement, copy_rows=false)
    }
  }
  if moves.is_empty() {
    return table
  }
  // Stable ownership for simultaneous moves, independent of branch order.
  moves.sort_by((a, b) => a.source.lexical_compare(b.source))
  if policy != AbortOnConflict {
    for claim in moves {
      self.check_target(tables, owners, claim)
    }
    return table
  }
  let choices : Array[KeyMove] = []
  let left : Map[Bytes, Contenders] = Map([])
  let right : Map[Bytes, Contenders] = Map([])
  for i, claim in moves {
    guard claim.alternative is Some(alt) else { continue }
    fn register(
      index : Map[Bytes, Contenders],
      key : Bytes,
      other : Bytes,
    ) -> Unit {
      guard key != claim.source else { return }
      let c = index.get_or_init(key, () => { first: i, partner: Some(other), })
      if c.partner != Some(other) {
        c.partner = None
      }
    }
    register(left, claim.target, alt)
    register(right, alt, claim.target)
    if claim.target != claim.source && alt != claim.source {
      choices.push(claim)
    }
  }
  for claim in moves {
    guard claim.alternative is None else { continue }
    // Different sources can block a fixed move under the two preferences.
    let blocker = match (left.get(claim.target), right.get(claim.target)) {
      (Some(a), Some(b)) => Some(moves[a.first.min(b.first)].source)
      _ => None
    }
    self.check_target(tables, owners, claim, blocker?)
  }
  for claim in choices {
    fn blocked(key : Bytes, c : Contenders) -> Bool {
      owners.contains(key) ||
      moves[c.first].source != claim.source ||
      c.partner is None
    }
    let alt = claim.alternative.unwrap()
    if blocked(claim.target, left.at(claim.target)) &&
      blocked(alt, right.at(alt)) &&
      owners.at(claim.source) is BothBranches(a, b) {
      self.note(
        BaselineMismatch,
        tables,
        rows=(a.position, b.position),
        column=claim.column,
      )
    }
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
  materialize~ : Bool,
) -> (ConflictReport, Array[Table]) raise SessionError {
  if lhs.format != rhs.format {
    raise session_error(FormatMismatch)
  }
  let left_group = Changegroup::new(limits~)
  left_group.add_batch(lhs)
  let right_group = Changegroup::new(limits=left_group.remaining())
  right_group.add_batch(rhs) catch {
    e => raise left_group.cumulative(e)
  }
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
      let merged = report.merge_table(
        (i, j),
        table,
        right[j],
        policy~,
        materialize~,
      )
      if materialize && !merged.changes.is_empty() {
        tables.push(merged)
      }
    } else if materialize {
      tables.push(table.materialize(copy_rows=false))
    }
  }
  if materialize {
    for _, j in unseen {
      tables.push(right[j].materialize(copy_rows=false))
    }
  }
  (report, tables)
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
  compare_branches(lhs, rhs, policy=AbortOnConflict, limits~, materialize=false).0
}

///|
/// Produce a single log relative to the common starting database. A policy
/// can pick one insert, resolve update versus delete, or select disputed
/// columns of two updates. All independent writes survive. A schema or
/// baseline contradiction fails the whole operation under every policy.
/// on_conflict runs only when an unresolved conflict or a schema or baseline
/// contradiction blocks the merge. Policy-resolved conflicts are returned
/// in MergeResult.report. Validation errors have no report.
/// Error locations refer to the normalized local side of a conflict.
pub fn merge_three_way(
  lhs : Batch,
  rhs : Batch,
  policy~ : ConflictPolicy,
  limits~ : Limits = Limits::default(),
  on_conflict? : (ConflictReport) -> Unit,
) -> MergeResult raise SessionError {
  let (report, tables) = compare_branches(
    lhs,
    rhs,
    policy~,
    limits~,
    materialize=true,
  )
  for event in report.conflicts {
    match event.kind {
      InsertInsert | UpdateDelete | DeleteUpdate | UpdateUpdateColumn =>
        if policy != AbortOnConflict {
          continue
        }
      _ => ()
    }
    if on_conflict is Some(notify) {
      notify(report)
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
  { batch: Batch::new(lhs.format, tables), report, }
}
