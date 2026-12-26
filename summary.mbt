///|
/// A header and counts, never references to row payloads. Both PK orders
/// remain available via the raw ordinals and the physical column list.
#derive(Eq, @debug.Debug)
pub struct TableSummary {
  raw_name : Bytes
  pk : Bytes
  column_count : Int32
  pk_columns : Array[Int32]
  changes : Int32
  inserts : Int32
  deletes : Int32
  updates : Int32
  indirect : Int32
  cells : Int32
  wire_bytes : Int32
  patch_bytes : Int32
  dropped_old_values : Int32
}

///|
pub impl Show for TableSummary with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
pub fn TableSummary::name_utf8(self : TableSummary) -> String? {
  strict_text(self.raw_name)
}

///|
pub fn TableSummary::name_lossy(self : TableSummary) -> String {
  @utf8.decode_lossy(self.raw_name)
}

///|
/// SQL declaration order. The pk_columns field uses physical order.
pub fn TableSummary::pk_order(self : TableSummary) -> Array[Int32] {
  declared_keys(self.pk)
}

///|
pub fn TableSummary::is_pk(self : TableSummary, col : Int32) -> Bool {
  is_key_column(self.pk, col)
}

///|
/// Counts are for table groups, not distinct names. A positive duplicate
/// flag is a reason to normalize before inversion, not a proof of conflict.
#derive(Eq, @debug.Debug)
pub struct Summary {
  format : Format
  table_groups : Int32
  tables : Array[TableSummary]
  has_duplicate_table_groups : Bool
  changes : Int32
  inserts : Int32
  deletes : Int32
  updates : Int32
  indirect : Int32
  cells : Int32
  wire_bytes : Int32
  patch_bytes : Int32
  dropped_old_values : Int32
}

///|
pub impl Show for Summary with fn output(self, logger) {
  logger.write_string(
    "\{self.format} groups=\{self.table_groups} changes=\{self.changes} inserts=\{self.inserts} updates=\{self.updates} deletes=\{self.deletes} indirect=\{self.indirect} cells=\{self.cells} bytes=\{self.wire_bytes} patch=\{self.patch_bytes} dropped=\{self.dropped_old_values}",
  )
}

///|
priv struct Tally {
  header : Table
  keys : Array[Int32]
  mut inserts : Int32
  mut deletes : Int32
  mut updates : Int32
  mut indirect : Int32
  mut cells : Int32
  mut patch : Int32
  mut dropped : Int32
}

///|
fn Tally::new(table : Table) -> Tally {
  {
    header: table,
    keys: table.pk_columns(),
    inserts: 0,
    deletes: 0,
    updates: 0,
    indirect: 0,
    cells: 0,
    patch: header_size(table).to_int(),
    dropped: 0,
  }
}

///|
/// The reader or model preflight has already proved all lengths fit Int.
/// Compact patch deletes never rescan the width of their table.
fn Tally::add(self : Tally, change : Change) -> Unit {
  if change.indirect {
    self.indirect += 1
  }
  self.patch += 2
  match change.op {
    Insert(row) => {
      self.inserts += 1
      self.cells += row.length()
      for cell in row {
        self.patch += cell_size(cell).to_int()
      }
    }
    Delete(row) => {
      self.deletes += 1
      self.cells += row.length()
      self.dropped += row.length() - self.keys.length()
      for col in self.keys {
        self.patch += cell_size(row[col]).to_int()
      }
    }
    Update(old~, new~) => {
      self.updates += 1
      self.cells += old.length() + new.length()
      for col in 0..<old.length() {
        if !self.header.is_pk(col) && !(old[col] is Undefined) {
          self.dropped += 1
        }
        self.patch += cell_size(patch_field(self.header, old, new, col)).to_int()
      }
    }
    PatchDelete(keys) => {
      self.deletes += 1
      self.cells += keys.length()
    }
    PatchUpdate(row) => {
      self.updates += 1
      self.cells += row.length()
    }
  }
}

///|
fn Tally::finish(self : Tally, format : Format, length : Int32) -> TableSummary {
  {
    raw_name: self.header.raw_name,
    pk: self.header.pk,
    column_count: self.header.column_count(),
    pk_columns: self.keys,
    changes: self.inserts + self.deletes + self.updates,
    inserts: self.inserts,
    deletes: self.deletes,
    updates: self.updates,
    indirect: self.indirect,
    cells: self.cells,
    wire_bytes: length,
    patch_bytes: if format == Patchset {
      length
    } else {
      self.patch
    },
    dropped_old_values: self.dropped,
  }
}

///|
fn totals(format : Format, tables : Array[TableSummary]) -> Summary {
  let names : Map[Bytes, Bool] = Map([])
  let mut inserts = 0
  let mut updates = 0
  let mut deletes = 0
  let mut indirect = 0
  let mut cells = 0
  let mut wire_bytes = 0
  let mut patch_bytes = 0
  let mut dropped_old_values = 0
  for t in tables {
    names[fold_name(t.raw_name)] = true
    inserts += t.inserts
    updates += t.updates
    deletes += t.deletes
    indirect += t.indirect
    cells += t.cells
    wire_bytes += t.wire_bytes
    patch_bytes += t.patch_bytes
    dropped_old_values += t.dropped_old_values
  }
  {
    format,
    table_groups: tables.length(),
    tables,
    has_duplicate_table_groups: names.length() != tables.length(),
    changes: inserts + updates + deletes,
    inserts,
    deletes,
    updates,
    indirect,
    cells,
    wire_bytes,
    patch_bytes,
    dropped_old_values,
  }
}

///|
/// Inspect the actual input once, retaining only per-table counts and a
/// single row. T patch_bytes predicts the canonical projected wire length.
/// P patch_bytes is the existing size. No old values are inferred for P.
pub fn summarize(
  input : BytesView,
  format? : Format,
  mode~ : DecodeMode = Compatible,
  limits~ : Limits = Limits::default(),
) -> Summary raise SessionError {
  let tables = []
  let mut current : Tally? = None
  let mut start = 0
  let mut fmt = format.unwrap_or(Changeset)
  ignore(
    visit(
      input,
      event => {
        match event {
          TableHeader(format~, table~, offset~) => {
            if current is Some(t) {
              tables.push(t.finish(fmt, offset.to_int() - start))
            }
            start = offset.to_int()
            fmt = format
            current = Some(Tally::new(table))
          }
          Row(change~, ..) => if current is Some(t) { t.add(change) }
          End(offset~) =>
            if current is Some(t) {
              tables.push(t.finish(fmt, offset.to_int() - start))
            }
        }
        true
      },
      format?,
      mode~,
      limits~,
    ),
  )
  totals(fmt, tables)
}

///|
/// Measure the current model using canonical length prefixes. For the exact
/// byte count of non-minimal input, use summarize on the original bytes.
pub fn Batch::summarize(self : Batch) -> Summary raise SessionError {
  ignore(validate_batch(self, Limits::unlimited()))
  let tables = self.tables.map(table => {
    let tally = Tally::new(table)
    let mut size = header_size(table).to_int()
    for change in table.changes {
      tally.add(change)
      size += 2
      match change.op {
        Update(old~, new~) => {
          for cell in old {
            size += cell_size(cell).to_int()
          }
          for cell in new {
            size += cell_size(cell).to_int()
          }
        }
        Insert(row) | Delete(row) | PatchDelete(row) | PatchUpdate(row) =>
          for cell in row {
            size += cell_size(cell).to_int()
          }
      }
    }
    tally.finish(self.format, size)
  })
  totals(self.format, tables)
}
