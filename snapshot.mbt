///|
priv struct ImageTable {
  schema : ImageSchema
  rows : RowTree[ReadOnlyArray[Cell]]
  bytes : Int64
}

///|
/// An immutable collection of tables. The index and quotas do not enter
/// equality. Only a pending reconciliation preview may widen the limits.
struct Snapshot {
  state : ReadOnlyArray[ImageTable]
  by_name : Map[Bytes, Int32]
  quota : StateQuota
}

///|
pub impl Eq for Snapshot with fn equal(a, b) {
  if a.state.length() != b.state.length() {
    return false
  }
  for i, table in a.state {
    let other = b.state[i]
    if table.schema != other.schema || table.rows != other.rows {
      return false
    }
  }
  true
}

///|
pub impl Show for Snapshot with fn output(self, logger) {
  let rows = self.state.fold(init=0L, (n, t) => n + t.rows.size().to_int64())
  logger.write_string("Snapshot(tables=\{self.state.length()}, rows=\{rows})")
}

///|
pub impl @debug.Debug for Snapshot with fn to_repr(self) {
  @debug.Repr::literal(Show::to_string(self))
}

///|
/// Limits exposed on the wire use Int32. A pending union may temporarily
/// exceed such a ceiling even when each source fits. Only error payloads
/// saturate. Never truncate the actual inherited allowance of that preview.
priv struct StateQuota {
  max_rows : Int64
  max_cells : Int64
  max_bytes : Int64
}

///|
fn StateQuota::including(
  self : StateQuota,
  rows : Int64,
  cells : Int64,
  bytes : Int64,
) -> StateQuota {
  {
    max_rows: self.max_rows.max(rows),
    max_cells: self.max_cells.max(cells),
    max_bytes: self.max_bytes.max(bytes),
  }
}

///|
fn StateQuota::check(
  self : StateQuota,
  rows : Int64,
  cells : Int64,
  bytes : Int64,
  table_index? : Int32,
  change_index? : Int32,
) -> Unit raise ReplayError {
  if rows > self.max_rows {
    raise RowLimit(limit=observed(self.max_rows), observed=observed(rows))
  }
  if cells > self.max_cells {
    raise Invalid(
      session_error(
        LimitExceeded(Cells, observed(self.max_cells), observed(cells)),
        table_index?,
        change_index?,
      ),
    )
  }
  if bytes > self.max_bytes {
    raise Invalid(
      session_error(
        LimitExceeded(TotalBytes, observed(self.max_bytes), observed(bytes)),
        table_index?,
        change_index?,
      ),
    )
  }
}

///|
fn image_row_bytes(row : ArrayView[Cell]) -> Int64 {
  row.fold(init=2L, (n, cell) => n + cell_size(cell))
}

///|
/// A bounded stable merge sort over input ordinals. This can propagate a
/// comparator error directly, and never relies on a comparator as a loop
/// bound. Already ordered runs require no copying.
fn ImageSchema::sorted_rows(
  self : ImageSchema,
  rows : Array[ReadOnlyArray[Cell]],
  ti : Int32,
) -> RowTree[ReadOnlyArray[Cell]] raise ReplayError {
  let order = Array::makei(rows.length(), i => i)
  let scratch = Array::make(rows.length(), 0)
  fn compare(i : Int32, j : Int32) -> Int32 raise ReplayError {
    self.compare_key(rows[order[i]][:], rows[order[j]][:], ti)
  }
  fn sort(lo : Int32, hi : Int32) -> Unit raise ReplayError {
    if hi - lo < 2 {
      return
    }
    let mid = lo + (hi - lo) / 2
    sort(lo, mid)
    sort(mid, hi)
    if compare(mid - 1, mid) <= 0 {
      return
    }
    let mut i = lo
    let mut j = mid
    for k in lo..<hi {
      if j == hi || (i < mid && compare(i, j) <= 0) {
        scratch[k] = order[i]
        i += 1
      } else {
        scratch[k] = order[j]
        j += 1
      }
    }
    for k in lo..<hi {
      order[k] = scratch[k]
    }
  }
  sort(0, rows.length())
  let mut duplicate = rows.length()
  for i in 1..<rows.length() {
    if compare(i - 1, i) == 0 {
      duplicate = duplicate.min(order[i])
    }
  }
  if duplicate < rows.length() {
    raise DuplicateKey(table_index=ti, change_index=duplicate)
  }
  let tree = RowTree::build(rows, order, 0, rows.length())
  self.check_order(tree, ti)
  tree
}

///|
fn ImageSchema::check_order(
  self : ImageSchema,
  tree : RowTree[ReadOnlyArray[Cell]],
  ti : Int32,
) -> Unit raise ReplayError {
  self.audit(tree, ti, row => row, compact=false)
}

///|
/// Check one strict inequality. The column whose comparison first
/// disagrees is more useful than the first custom column in the schema.
fn ImageSchema::require_before(
  self : ImageSchema,
  a : ReadOnlyArray[Cell],
  b : ReadOnlyArray[Cell],
  ti : Int32,
  compact~ : Bool = false,
  via? : ReadOnlyArray[Cell],
) -> Unit raise ReplayError {
  if self.compare_key(a[:], b[:], ti, compact~, other_compact=compact) >= 0 {
    raise InvalidCollation(
      table_index=ti,
      column_index=self.suspect_column(a, b, compact~, via?),
    )
  }
}

///|
/// On a failed triple, prefer evidence of a broken preorder over the
/// column breaking the tie between the endpoints.
fn ImageSchema::suspect_column(
  self : ImageSchema,
  a : ReadOnlyArray[Cell],
  b : ReadOnlyArray[Cell],
  compact~ : Bool = false,
  via? : ReadOnlyArray[Cell],
) -> Int32 {
  if via is Some(mid) {
    for i, c in self.order {
      let index = if compact { self.compact[i] } else { c }
      let rule = self.rules[c]
      if rule is Custom(_, _) &&
        a[index] is Text(x) &&
        mid[index] is Text(y) &&
        b[index] is Text(z) {
        let xy = rule.compare(x, y)
        let yz = rule.compare(y, z)
        let xz = rule.compare(x, z)
        // Equal values must compare alike to a third value. Two strict
        // steps in the same direction must have that same strict sign.
        if (xy == 0 && xz != yz) ||
          (yz == 0 && xz != xy) ||
          (xy == yz && xz != xy) {
          return c
        }
      }
    }
  }
  let mut suspect = self.custom_key.unwrap()
  for i, c in self.order {
    let index = if compact { self.compact[i] } else { c }
    if self.rules[c] is Custom(_, _) &&
      a[index] is Text(x) &&
      b[index] is Text(y) &&
      x != y {
      suspect = c
      if self.rules[c].compare(x, y) != 0 {
        break
      }
    }
  }
  suspect
}

///|
fn ImageSchema::ambiguity(
  self : ImageSchema,
  ti : Int32,
) -> ((ReadOnlyArray[Cell], ReadOnlyArray[Cell]) -> Unit raise ReplayError)? {
  self.custom_key.map(_ => {
    (a, b) => {
      raise InvalidCollation(
        table_index=ti,
        column_index=self.suspect_column(a, b),
      )
    }
  })
}

///|
/// A comparison contract cannot be proved for arbitrary callbacks. Audit
/// all adjacent keys, and also the ends of consecutive triples: a three-key
/// cycle can otherwise pass every adjacent comparison. Check subtree bounds
/// so that rotating a node cannot silently invalidate its search path.
fn[T] ImageSchema::audit(
  self : ImageSchema,
  tree : RowTree[T],
  ti : Int32,
  project : (T) -> ReadOnlyArray[Cell],
  compact~ : Bool,
) -> Unit raise ReplayError {
  guard self.custom_key is Some(_) else { return }
  fn before(
    a : ReadOnlyArray[Cell],
    b : ReadOnlyArray[Cell],
  ) -> Unit raise ReplayError {
    self.require_before(a, b, ti, compact~)
  }
  let mut prev : ReadOnlyArray[Cell]? = None
  let mut older : ReadOnlyArray[Cell]? = None
  fn visit(
    node : RowTree[T],
    lo : ReadOnlyArray[Cell]?,
    hi : ReadOnlyArray[Cell]?,
  ) -> Unit raise ReplayError {
    if node is Node(item, _, left, right) {
      let row = project(item)
      // Even the only key in a tree, or a component following a distinct
      // prefix, must remain reflexive when the snapshot is used again.
      for i, c in self.columns {
        if self.rules[c] is Custom(_, _) {
          self.check_reflexive(row[if compact { i } else { c }], ti, c)
        }
      }
      if lo is Some(a) {
        before(a, row)
      }
      if hi is Some(b) {
        before(row, b)
      }
      visit(left, lo, Some(row))
      if prev is Some(a) {
        before(a, row)
      }
      if older is Some(a) {
        self.require_before(a, row, ti, compact~, via?=prev)
      }
      older = prev
      prev = Some(row)
      visit(right, Some(row), hi)
    }
  }
  visit(tree, None, None)
}

///|
/// Validate a complete table image and take ownership. Empty and irregular
/// Compatible headers are preserved. Constraints and rule lists are
/// normalized, and an ambiguous key reports its earliest duplicate input row.
pub fn Snapshot::new(
  images : Array[TableImage],
  limits~ : Limits = Limits::default(),
  max_rows? : Int32,
) -> Snapshot raise ReplayError {
  limits.validate() catch {
    e => raise Invalid(e)
  }
  let max_rows = max_rows.unwrap_or(limits.max_cells)
  if max_rows < 0 {
    raise InvalidRowLimit(max_rows)
  }
  let quota : StateQuota = {
    max_rows: max_rows.to_int64(),
    max_cells: limits.max_cells.to_int64(),
    max_bytes: limits.max_bytes.to_int64(),
  }
  let by_name : Map[Bytes, Int32] = Map([])
  let entries : Array[(Bytes, ImageTable)] = []
  let mut count = 0L
  let mut cells = 0L
  let mut total = 0L
  for ti, image in images {
    let (keys, header_end) = validate_header(image.header, ti, limits, total) catch {
      e => raise Invalid(e)
    }
    let name = fold_name(image.header.raw_name)
    if by_name.contains(name) {
      raise Invalid(session_error(SchemaMismatch, table_index=ti))
    }
    by_name[name] = ti
    let schema = ImageSchema::new(image, keys, ti)
    let width = schema.pk.length()
    let start = total
    total = header_end
    let values : Array[ReadOnlyArray[Cell]] = []
    for ri, row in image.rows {
      if row.length() != width {
        raise Invalid(
          session_error(WrongWidth, table_index=ti, change_index=ri),
        )
      }
      count += 1L
      cells += width.to_int64()
      total += image_row_bytes(row)
      quota.check(count, cells, total, table_index=ti, change_index=ri)
      for col, cell in row {
        schema.check_value(cell, ti, ri, col)
        if schema.pk[col] != 0 {
          if cell is Null ||
            cell is Undefined ||
            (schema.integer_pk && !(cell is Integer(_))) {
            raise Invalid(
              session_error(
                InvalidKey,
                table_index=ti,
                change_index=ri,
                column_index=col,
              ),
            )
          }
        } else if cell is Undefined {
          raise Invalid(
            session_error(
              InvalidField,
              table_index=ti,
              change_index=ri,
              column_index=col,
            ),
          )
        }
      }
      if schema.violation(row) is Some(col) {
        raise Invalid(
          session_error(
            InvalidField,
            table_index=ti,
            change_index=ri,
            column_index=col,
          ),
        )
      }
      values.push(ReadOnlyArray::makei(width, i => row[i].detach()))
    }
    entries.push(
      (
        name,
        { schema, rows: schema.sorted_rows(values, ti), bytes: total - start, },
      ),
    )
  }
  entries.sort_by((x, y) => x.0.lexical_compare(y.0))
  let state = ReadOnlyArray::makei(entries.length(), i => {
    let (name, table) = entries[i]
    by_name[name] = i
    table
  })
  { state, by_name, quota, }
}

///|
/// Export fresh mutable arrays, ordered by folded table name and declared
/// primary key. No result array or header is shared with the snapshot.
pub fn Snapshot::tables(self : Snapshot) -> Array[TableImage] {
  Array::makei(self.state.length(), i => {
    let table = self.state[i]
    let rows = Array(capacity=table.rows.size())
    table.rows.each(row => rows.push(row[:].to_owned()))
    table.schema.to_image(rows)
  })
}
