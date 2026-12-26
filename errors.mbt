///|
/// A resource counted by the reader or transaction group.
#derive(Eq, @debug.Debug)
pub(all) enum Budget {
  TotalBytes
  Columns
  Cells
  Tables
}

///|
pub impl Show for Budget with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Diagnostic categories. A limit error gives the resource, limit and first
/// observed excess. Row and branch conflicts never include database values.
#derive(Eq, @debug.Debug)
pub(all) enum ErrorCode {
  InvalidLimits(Budget)
  LimitExceeded(Budget, Int32, Int32)
  UnexpectedEof
  NonCanonicalVarint
  VarintOverflow
  InvalidHeader
  FormatMismatch
  InvalidColumns
  InvalidName
  InvalidText
  InvalidPrimaryKey
  EmptyGroup
  InvalidOperation
  InvalidIndirect
  InvalidTag
  WrongWidth
  InvalidKey
  InvalidField
  InvalidUpdate
  ExpectedChangeset
  StreamClosed
  SchemaMismatch
  SequenceConflict
  MergeConflict
}

///|
pub impl Show for ErrorCode with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Positions are zero-based. Change indices are local to the table group.
/// The first unavailable byte marks truncation. Model errors have no offset.
#derive(Eq, @debug.Debug)
pub(all) suberror SessionError {
  SessionError(
    code~ : ErrorCode,
    offset~ : Int32?,
    table_index~ : Int32?,
    change_index~ : Int32?,
    column_index~ : Int32?,
    stream_offset~ : Int64?,
  )
}

///|
pub fn SessionError::code(self : SessionError) -> ErrorCode {
  let SessionError(code~, ..) = self
  code
}

///|
pub fn SessionError::offset(self : SessionError) -> Int32? {
  let SessionError(offset~, ..) = self
  offset
}

///|
pub fn SessionError::table_index(self : SessionError) -> Int32? {
  let SessionError(table_index~, ..) = self
  table_index
}

///|
pub fn SessionError::change_index(self : SessionError) -> Int32? {
  let SessionError(change_index~, ..) = self
  change_index
}

///|
pub fn SessionError::column_index(self : SessionError) -> Int32? {
  let SessionError(column_index~, ..) = self
  column_index
}

///|
pub fn SessionError::stream_offset(self : SessionError) -> Int64? {
  let SessionError(stream_offset~, ..) = self
  stream_offset
}

///|
pub impl Show for SessionError with fn output(self, logger) {
  logger.write_string(Show::to_string(self.code()))
  if self.stream_offset() is Some(n) {
    logger.write_string(" at byte \{n}")
  } else if self.offset() is Some(n) {
    logger.write_string(" at byte \{n}")
  }
  if self.table_index() is Some(n) {
    logger.write_string(" table[\{n}]")
  }
  if self.change_index() is Some(n) {
    logger.write_string(" change[\{n}]")
  }
  if self.column_index() is Some(n) {
    logger.write_string(" column[\{n}]")
  }
}

///|
fn session_error(
  code : ErrorCode,
  offset? : Int32,
  table_index? : Int32,
  change_index? : Int32,
  column_index? : Int32,
) -> SessionError {
  SessionError(
    code~,
    offset~,
    table_index~,
    change_index~,
    column_index~,
    stream_offset=None,
  )
}

///|
/// Limits apply to the whole input except max_columns, which is per group.
#derive(Eq, @debug.Debug)
pub struct Limits {
  max_bytes : Int32
  max_columns : Int32
  max_cells : Int32
  max_tables : Int32
}

///|
pub impl Show for Limits with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub fn Limits::new(
  max_bytes~ : Int32 = 16777216,
  max_columns~ : Int32 = 2000,
  max_cells~ : Int32 = 1000000,
  max_tables~ : Int32 = 4096,
) -> Limits {
  { max_bytes, max_columns, max_cells, max_tables, }
}

///|
pub fn Limits::default() -> Limits {
  Limits::new()
}

///|
pub impl Default for Limits with fn default() {
  Limits::new()
}

///|
/// Only use for trusted data. The column and host index widths still apply.
pub fn Limits::unlimited() -> Limits {
  Limits::new(
    max_bytes=0x7fffffff,
    max_columns=32767,
    max_cells=0x7fffffff,
    max_tables=0x7fffffff,
  )
}

///|
pub fn Limits::validate(self : Limits) -> Unit raise SessionError {
  if self.max_bytes < 0 {
    raise session_error(InvalidLimits(TotalBytes))
  }
  if self.max_columns < 0 || self.max_columns > 32767 {
    raise session_error(InvalidLimits(Columns))
  }
  if self.max_cells < 0 {
    raise session_error(InvalidLimits(Cells))
  }
  if self.max_tables < 0 {
    raise session_error(InvalidLimits(Tables))
  }
}
