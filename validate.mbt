///|
/// Share field rules between the reader (before payload allocation) and
/// the writer (before emitting any bytes). Only a new key may be omitted.
fn field_problem(
  key~ : Bool,
  complete~ : Bool,
  after~ : Bool,
  old_present~ : Bool,
  missing~ : Bool,
  sql_null~ : Bool,
) -> ErrorCode? {
  if key {
    if sql_null || (missing && !after) {
      return Some(InvalidKey)
    }
  } else if complete && missing {
    return Some(InvalidField)
  } else if after && old_present == missing {
    return Some(InvalidUpdate)
  }
  None
}

///|
fn varint_size(n : Int32) -> Int32 {
  if n < 128 {
    1
  } else if n < 16384 {
    2
  } else if n < 2097152 {
    3
  } else if n < 268435456 {
    4
  } else {
    5
  }
}

///|
/// Widen *before* adding framing bytes. A forged model can repeat a single
/// view often enough to exceed the output range without allocating that data.
fn cell_size(cell : Cell) -> Int64 {
  match cell {
    Undefined | Null => 1L
    Integer(_) | RealBits(_) => 9L
    Text(bytes) | Blob(bytes) =>
      (1 + varint_size(bytes.length())).to_int64() + bytes.length().to_int64()
  }
}

///|
fn header_size(table : Table) -> Int64 {
  (2 + varint_size(table.pk.length()) + table.pk.length()).to_int64() +
  table.raw_name.length().to_int64()
}

///|
fn observed(n : Int64) -> Int32 {
  if n > 0x7fffffffL {
    0x7fffffff
  } else {
    n.to_int()
  }
}

///|
/// Validate the same Compatible header before reading a batch or image.
fn validate_header(
  table : Table,
  ti : Int32,
  limits : Limits,
  prior : Int64,
  prior_tables~ : Int32 = 0,
) -> (Array[Int32], Int64) raise SessionError {
  if ti >= limits.max_tables - prior_tables {
    raise session_error(
      LimitExceeded(
        Tables,
        limits.max_tables,
        observed(prior_tables.to_int64() + ti.to_int64() + 1L),
      ),
      table_index=ti,
    )
  }
  let width = table.column_count()
  if width == 0 || width > 32767 {
    raise session_error(InvalidColumns, table_index=ti)
  }
  if width > limits.max_columns {
    raise session_error(
      LimitExceeded(Columns, limits.max_columns, width),
      table_index=ti,
    )
  }
  let keys = table.pk_columns()
  if keys.is_empty() || keys.length() > 255 {
    raise session_error(InvalidPrimaryKey, table_index=ti)
  }
  let total = prior + header_size(table)
  if total > limits.max_bytes.to_int64() {
    raise session_error(
      LimitExceeded(TotalBytes, limits.max_bytes, observed(total)),
      table_index=ti,
    )
  }
  if table.raw_name.find(b"\x00") is Some(_) {
    raise session_error(InvalidName, table_index=ti)
  }
  (keys, total)
}

///|
/// All input models, including caller-created mutable arrays, take this
/// path before encoding, transforming or entering a changegroup.
fn validate_batch(
  batch : Batch,
  limits : Limits,
  prior_bytes~ : Int32 = 0,
  prior_cells~ : Int32 = 0,
  prior_tables~ : Int32 = 0,
) -> (Int32, Int32) raise SessionError {
  limits.validate()
  let mut total = prior_bytes.to_int64()
  let mut cells = prior_cells
  for ti, table in batch.tables {
    let (keys, header_end) = validate_header(
      table,
      ti,
      limits,
      total,
      prior_tables~,
    )
    total = header_end
    let width = table.column_count()
    for ri, change in table.changes {
      let (first, second) : (Array[Cell], Array[Cell]?) = match
        (batch.format, change.op) {
        (_, Insert(row))
        | (Changeset, Delete(row))
        | (Patchset, PatchUpdate(row))
        | (Patchset, PatchDelete(row)) => (row, None)
        (Changeset, Update(old~, new~)) => (old, Some(new))
        _ =>
          raise session_error(InvalidOperation, table_index=ti, change_index=ri)
      }
      let compact = change.op is PatchDelete(_)
      let complete = change.op is Insert(_) || change.op is Delete(_)
      let n = if compact { keys.length() } else { width }
      if first.length() != n || (second is Some(row) && row.length() != width) {
        raise session_error(WrongWidth, table_index=ti, change_index=ri)
      }
      let slots = if second is Some(_) { 2 * width } else { n }
      if slots > limits.max_cells - cells {
        raise session_error(
          LimitExceeded(
            Cells,
            limits.max_cells,
            observed(cells.to_int64() + slots.to_int64()),
          ),
          table_index=ti,
          change_index=ri,
        )
      }
      cells += slots
      total += 2L
      let mut changed = false
      for s in 0..<slots {
        let after = s >= n
        let col = if compact { keys[s] } else if after { s - n } else { s }
        let cell = if after && second is Some(new) {
          new[col]
        } else {
          first[s]
        }
        let missing = cell is Undefined
        if field_problem(
            key=table.is_pk(col),
            complete~,
            after~,
            old_present=after && !(first[col] is Undefined),
            missing~,
            sql_null=cell is Null,
          )
          is Some(code) {
          raise session_error(
            code,
            table_index=ti,
            change_index=ri,
            column_index=col,
          )
        }
        if after && !missing {
          changed = true
        }
        total += cell_size(cell)
      }
      if second is Some(_) && !changed {
        raise session_error(InvalidUpdate, table_index=ti, change_index=ri)
      }
      if total > limits.max_bytes.to_int64() {
        raise session_error(
          LimitExceeded(TotalBytes, limits.max_bytes, observed(total)),
          table_index=ti,
          change_index=ri,
        )
      }
    }
  }
  (total.to_int(), cells)
}
