///|
/// The leading table marker is 0x54 for a changeset and 0x50 for a patchset.
#derive(Eq, @debug.Debug)
pub(all) enum Format {
  Changeset
  Patchset
}

///|
pub impl Show for Format with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Detect a marker without claiming that the rest of the input is valid.
pub fn detect_format(input : BytesView) -> Format? {
  match input.get(0) {
    Some(0x54) => Some(Changeset)
    Some(0x50) => Some(Patchset)
    _ => None
  }
}

///|
/// Undefined is a missing field, never a SQL NULL. RealBits uses bitwise
/// equality, even for NaNs and signed zeros. Text need not be valid UTF-8.
#derive(Eq, @debug.Debug)
pub(all) enum Cell {
  Undefined
  Null
  Integer(Int64)
  RealBits(UInt64)
  Text(BytesView)
  Blob(BytesView)
}

///|
pub impl Show for Cell with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub fn Cell::int(value : Int64) -> Cell {
  Integer(value)
}

///|
pub fn Cell::real(value : Double) -> Cell {
  RealBits(value.reinterpret_as_uint64())
}

///|
pub fn Cell::as_double(self : Cell) -> Double? {
  match self {
    RealBits(bits) => Some(bits.reinterpret_as_double())
    _ => None
  }
}

///|
pub fn Cell::text(value : String) -> Cell raise SessionError {
  Text(checked_utf8(value, InvalidText)[:])
}

///|
pub fn Cell::as_string(self : Cell) -> String? {
  match self {
    Text(bytes) => strict_text(bytes)
    _ => None
  }
}

///|
/// Decode TEXT with replacement characters. Other storage classes use
/// their diagnostic spelling, so a BLOB cannot be mistaken for text.
pub fn Cell::as_string_lossy(self : Cell) -> String {
  match self {
    Text(bytes) => @utf8.decode_lossy(bytes)
    _ => Show::to_string(self)
  }
}

///|
pub fn Cell::blob(value : Bytes) -> Cell {
  Blob(value[:])
}

///|
/// Retain just this value, releasing any larger backing input.
pub fn Cell::detach(self : Cell) -> Cell {
  match self {
    Text(v) => Text(v.to_owned()[:])
    Blob(v) => Blob(v.to_owned()[:])
    _ => self
  }
}

///|
/// For Update, supply two full-width arrays. Put keys in old and leave
/// their new slots Undefined. PatchUpdate has one full-width array with
/// keys and changed non-keys. PatchDelete has only the K key values in
/// physical column order, regardless of their declaration order.
#derive(Eq, @debug.Debug)
pub(all) enum Op {
  Insert(Array[Cell])
  Delete(Array[Cell])
  Update(old~ : Array[Cell], new~ : Array[Cell])
  PatchDelete(Array[Cell])
  PatchUpdate(Array[Cell])
}

///|
pub impl Show for Op with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
#derive(Eq, @debug.Debug)
pub(all) struct Change {
  indirect : Bool
  op : Op
}

///|
pub impl Show for Change with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
fn Change::map_rows(self : Change, f : (Array[Cell]) -> Array[Cell]) -> Change {
  let op : Op = match self.op {
    Insert(row) => Insert(f(row))
    Delete(row) => Delete(f(row))
    Update(old~, new~) => Update(old=f(old), new=f(new))
    PatchDelete(keys) => PatchDelete(f(keys))
    PatchUpdate(row) => PatchUpdate(f(row))
  }
  { indirect: self.indirect, op, }
}

///|
/// Copy the mutable row arrays, sharing immutable byte views.
fn Change::copy(self : Change) -> Change {
  self.map_rows(row => row.copy())
}

///|
pub fn Change::detach(self : Change) -> Change {
  self.map_rows(row => row.map(cell => cell.detach()))
}

///|
/// A single table group. The name excludes the terminating zero.
/// PK bytes are the original SQLite ordinals, not a Boolean mask.
#derive(Eq, @debug.Debug)
pub(all) struct Table {
  raw_name : Bytes
  pk : Bytes
  changes : Array[Change]
}

///|
pub impl Show for Table with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Supply zero-based column indices in SQL PRIMARY KEY order, as returned
/// by pk_order(). For PRIMARY KEY(c, a) on (a, b, c), pass pk_order=[2, 0].
pub fn Table::new(
  name : String,
  column_count~ : Int32,
  pk_order~ : Array[Int32],
  changes~ : Array[Change] = [],
) -> Table raise SessionError {
  guard column_count > 0 && column_count <= 32767 else {
    raise session_error(InvalidColumns)
  }
  guard pk_order.length() > 0 && pk_order.length() <= 255 else {
    raise session_error(InvalidPrimaryKey)
  }
  let pk : Array[Byte] = Array::make(column_count, 0)
  for ordinal, col in pk_order {
    guard col >= 0 && col < column_count && pk[col] == 0 else {
      raise session_error(InvalidPrimaryKey)
    }
    pk[col] = (ordinal + 1).to_byte()
  }
  Table::from_raw(
    checked_utf8(name, InvalidName),
    pk=Bytes::from_array(pk),
    changes~,
  )
}

///|
/// Construct a header from the original bytes. Row layouts are checked
/// when a format is known, before encoding or transforming the batch.
pub fn Table::from_raw(
  raw_name : Bytes,
  pk~ : Bytes,
  changes~ : Array[Change] = [],
) -> Table raise SessionError {
  guard pk.length() > 0 && pk.length() <= 32767 else {
    raise session_error(InvalidColumns)
  }
  guard raw_name.find(b"\x00") is None else { raise session_error(InvalidName) }
  let table = { raw_name, pk, changes, }
  let count = table.pk_columns().length()
  guard count > 0 && count <= 255 else {
    raise session_error(InvalidPrimaryKey)
  }
  table
}

///|
pub fn Table::name_utf8(self : Table) -> String? {
  strict_text(self.raw_name)
}

///|
pub fn Table::name_lossy(self : Table) -> String {
  @utf8.decode_lossy(self.raw_name)
}

///|
pub fn Table::column_count(self : Table) -> Int32 {
  self.pk.length()
}

///|
pub fn Table::is_pk(self : Table, col : Int32) -> Bool {
  is_key_column(self.pk, col)
}

///|
fn is_key_column(pk : Bytes, col : Int32) -> Bool {
  col >= 0 && col < pk.length() && pk[col] != 0
}

///|
/// Key columns in ascending physical order, matching compact PatchDelete
/// values. This is [0, 2] even for PRIMARY KEY(c, a) on (a, b, c).
pub fn Table::pk_columns(self : Table) -> Array[Int32] {
  physical_keys(self.pk)
}

///|
fn physical_keys(pk : Bytes) -> Array[Int32] {
  let cols = []
  for i, ordinal in pk {
    if ordinal != 0 {
      cols.push(i)
    }
  }
  cols
}

///|
/// SQL declaration order, suitable for Table::new's pk_order argument.
/// Equal legacy ordinals tie-break by physical index.
pub fn Table::pk_order(self : Table) -> Array[Int32] {
  declared_keys(self.pk)
}

///|
fn declared_keys(pk : Bytes) -> Array[Int32] {
  let cols = physical_keys(pk)
  cols.sort_by((a, b) => {
    let d = pk[a].to_int() - pk[b].to_int()
    if d == 0 {
      a - b
    } else {
      d
    }
  })
  cols
}

///|
pub fn Table::detach(self : Table) -> Table {
  { ..self, changes: self.changes.map(c => c.detach()), }
}

///|
/// An ordered list of groups in a single format. No database is involved.
#derive(@debug.Debug)
pub struct Batch {
  format : Format
  tables : Array[Table]
  priv length_notes : Array[LintWarning]
}

///|
/// Source length spellings are provenance, not part of value equality.
pub impl Eq for Batch with fn equal(a, b) {
  a.format == b.format && a.tables == b.tables
}

///|
pub impl Show for Batch with fn output(self, logger) {
  logger.write_string(
    "Batch(format=\{self.format}, tables=\{@debug.to_string(self.tables)})",
  )
}

///|
pub fn Batch::new(format : Format, tables : Array[Table]) -> Batch {
  { format, tables, length_notes: [], }
}

///|
pub fn Batch::detach(self : Batch) -> Batch {
  { ..self, tables: self.tables.map(t => t.detach()), }
}
