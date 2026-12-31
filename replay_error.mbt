///|
/// Conflicts during ordered replay. Only Data and KeyConflict can be
/// overridden with Replace.
#derive(Eq, @debug.Debug)
pub(all) enum ApplyKind {
  Data
  NotFound
  KeyConflict
  Constraint
}

///|
pub impl Show for ApplyKind with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Positions are zero-based. Construction uses the input images and rows,
/// replay uses the original batch, and a decision callback uses local_diff.
/// No variant retains the user's data or the exception from a callback.
#derive(Eq, @debug.Debug)
pub(all) suberror ReplayError {
  Invalid(SessionError)
  InvalidRowLimit(Int32)
  RowLimit(limit~ : Int32, observed~ : Int32)
  DuplicateKey(table_index~ : Int32, change_index~ : Int32)
  InvalidCollation(table_index~ : Int32, column_index~ : Int32)
  UnsupportedNumber(
    table_index~ : Int32,
    change_index~ : Int32,
    column_index~ : Int32,
  )
  KeyOnlyUpdate(format~ : Format, table_index~ : Int32, change_index~ : Int32)
  Aborted(
    kind~ : ApplyKind,
    table_index~ : Int32,
    change_index~ : Int32,
    column_index~ : Int32?,
  )
  InvalidAction(kind~ : ApplyKind, table_index~ : Int32, change_index~ : Int32)
  CallbackFailed(
    table_index~ : Int32,
    change_index~ : Int32?,
    column_index~ : Int32?,
  )
  OldMismatch(
    table_index~ : Int32,
    change_index~ : Int32,
    column_index~ : Int32,
  )
  OnBranch(remote~ : Bool, cause~ : ReplayError)
}

///|
pub impl Show for ReplayError with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}
