///|
/// Input and export format for one logical table. The header contributes
/// only its raw name and PK bytes. Column numbers are zero-based.
#derive(Eq, @debug.Debug)
pub struct TableImage {
  header : Table
  rows : Array[Array[Cell]]
  collations : Array[(Int32, Collation)]
  not_null : Array[Int32]
  integer_pk : Bool
}

///|
pub impl Show for TableImage with fn output(self, logger) {
  logger.write_string(
    "TableImage(columns=\{self.header.column_count()}, rows=\{self.rows.length()})",
  )
}

///|
/// Describe a table. Snapshot::new validates and detaches the supplied data.
/// Set integer_pk only for an INTEGER PRIMARY KEY that aliases the rowid.
pub fn TableImage::new(
  header : Table,
  rows~ : Array[Array[Cell]] = [],
  collations~ : Array[(Int32, Collation)] = [],
  not_null~ : Array[Int32] = [],
  integer_pk~ : Bool = false,
) -> TableImage {
  { header, rows, collations, not_null, integer_pk, }
}

///|
/// columns is in physical order. order and compact address the same key
/// in its declaration order in a full row and a compact delete respectively.
#derive(Eq, @debug.Debug)
priv struct ImageSchema {
  raw_name : Bytes
  pk : Bytes
  columns : ReadOnlyArray[Int32]
  order : ReadOnlyArray[Int32]
  compact : ReadOnlyArray[Int32]
  rules : ReadOnlyArray[Collation]
  not_null : ReadOnlyArray[Int32]
  integer_pk : Bool
  custom_key : Int32?
}

///|
fn ImageSchema::new(
  image : TableImage,
  columns : Array[Int32],
  ti : Int32,
) -> ImageSchema raise ReplayError {
  let header = image.header
  if image.integer_pk && columns.length() != 1 {
    raise Invalid(session_error(InvalidPrimaryKey, table_index=ti))
  }
  let width = header.column_count()
  let rules : Array[Collation] = Array::make(width, Binary)
  let seen = Array::make(width, false)
  fn check(col : Int32) -> Unit raise ReplayError {
    if col < 0 || col >= width || seen[col] {
      raise Invalid(
        session_error(InvalidColumns, table_index=ti, column_index=col),
      )
    }
    seen[col] = true
  }
  for entry in image.collations {
    check(entry.0)
    rules[entry.0] = entry.1
  }
  for entry in image.collations {
    seen[entry.0] = false
  }
  for col in image.not_null {
    check(col)
  }
  let not_null = []
  for col, required in seen {
    if required && !header.is_pk(col) {
      not_null.push(col)
    }
  }
  let compact = Array::makei(columns.length(), i => i)
  compact.sort_by((i, j) => {
    let d = header.pk[columns[i]].to_int() - header.pk[columns[j]].to_int()
    if d == 0 {
      i - j
    } else {
      d
    }
  })
  let mut custom_key = None
  for col in columns {
    if rules[col] is Custom(_, _) {
      custom_key = Some(col)
      break
    }
  }
  {
    raw_name: header.raw_name,
    pk: header.pk,
    columns: ReadOnlyArray::from_array(columns),
    compact: ReadOnlyArray::from_array(compact),
    order: ReadOnlyArray::makei(columns.length(), i => columns[compact[i]]),
    rules: ReadOnlyArray::from_array(rules),
    not_null: ReadOnlyArray::from_array(not_null),
    integer_pk: image.integer_pk,
    custom_key,
  }
}

///|
fn ImageSchema::header(self : ImageSchema) -> Table {
  { raw_name: self.raw_name, pk: self.pk, changes: [], }
}

///|
fn ImageSchema::to_image(
  self : ImageSchema,
  rows : Array[Array[Cell]],
) -> TableImage {
  let collations = []
  for col, rule in self.rules {
    if rule != Binary {
      collations.push((col, rule))
    }
  }
  TableImage::new(
    self.header(),
    rows~,
    collations~,
    not_null=self.not_null[:].to_owned(),
    integer_pk=self.integer_pk,
  )
}

///|
fn Cell::is_nan(self : Cell) -> Bool {
  self is RealBits(bits) && bits.reinterpret_as_double().is_nan()
}

///|
fn ImageSchema::check_value(
  self : ImageSchema,
  value : Cell,
  ti : Int32,
  ri : Int32,
  col : Int32,
) -> Unit raise ReplayError {
  if value.is_nan() {
    raise UnsupportedNumber(table_index=ti, change_index=ri, column_index=col)
  }
  self.check_reflexive(value, ti, col)
}

///|
fn ImageSchema::check_reflexive(
  self : ImageSchema,
  value : Cell,
  ti : Int32,
  col : Int32,
) -> Unit raise ReplayError {
  if value is Text(x) &&
    self.rules[col] is Custom(_, _) &&
    self.rules[col].compare(x, x) != 0 {
    raise InvalidCollation(table_index=ti, column_index=col)
  }
}

///|
/// Only TEXT invokes a collation. Refuse a broken callback before using
/// its result in an index. Compare signs after normalization, never negate
/// a raw user-supplied Int32.
fn ImageSchema::compare_cell(
  self : ImageSchema,
  a : Cell,
  b : Cell,
  ti : Int32,
  col : Int32,
) -> Int32 raise ReplayError {
  guard a is Text(x) && b is Text(y) else { return a.compare_storage(b) }
  let rule = self.rules[col]
  let d = rule.compare(x, y)
  if rule is Custom(_, _) &&
    (
      rule.compare(x, x) != 0 ||
      rule.compare(y, y) != 0 ||
      rule.compare(y, x) != -d
    ) {
    raise InvalidCollation(table_index=ti, column_index=col)
  }
  d
}

///|
fn ImageSchema::compare_key(
  self : ImageSchema,
  a : ArrayView[Cell],
  b : ArrayView[Cell],
  ti : Int32,
  compact~ : Bool = false,
  other_compact~ : Bool = false,
) -> Int32 raise ReplayError {
  for i, col in self.order {
    let d = self.compare_cell(
      a[if compact { self.compact[i] } else { col }],
      b[if other_compact { self.compact[i] } else { col }],
      ti,
      col,
    )
    if d != 0 {
      return d
    }
  }
  0
}

///|
fn ImageSchema::violation(self : ImageSchema, row : ArrayView[Cell]) -> Int32? {
  for col in self.not_null {
    if row[col] is Null {
      return Some(col)
    }
  }
  None
}
