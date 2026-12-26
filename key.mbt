///|
/// Storage order for BINARY comparison. Undefined sorts before NULL, then
/// numbers, TEXT, and BLOB. NaNs sort after all other numbers by raw bits.
/// Equal numeric keys can still represent different stored values (Cell Eq).
pub fn Cell::compare_storage(self : Cell, other : Cell) -> Int32 {
  match (self, other) {
    (Integer(x), Integer(y)) => x.compare(y)
    (Integer(x), RealBits(y)) => compare_int_real(x, y.reinterpret_as_double())
    (RealBits(x), Integer(y)) => -compare_int_real(y, x.reinterpret_as_double())
    (RealBits(x), RealBits(y)) => {
      let left = x.reinterpret_as_double()
      let right = y.reinterpret_as_double()
      if left.is_nan() {
        if right.is_nan() {
          x.compare(y)
        } else {
          1
        }
      } else if right.is_nan() {
        -1
      } else if left == right {
        0
      } else {
        left.compare(right)
      }
    }
    (Text(x), Text(y)) | (Blob(x), Blob(y)) => x.lexical_compare(y)
    _ => self.storage_rank().compare(other.storage_rank())
  }
}

///|
fn Cell::storage_rank(self : Cell) -> Int32 {
  match self {
    Undefined => 0
    Null => 1
    Integer(_) | RealBits(_) => 2
    Text(_) => 3
    Blob(_) => 4
  }
}

///|
/// A finite binary64 with a fractional part is smaller than 2^52 in
/// magnitude. Its truncated integral part is therefore exact in binary64.
/// Larger values that pass the range check are already exact integers.
fn compare_int_real(x : Int64, y : Double) -> Int32 {
  if y.is_nan() || y >= 9223372036854775808.0 {
    return -1
  }
  if y < -9223372036854775808.0 {
    return 1
  }
  let truncated = y.to_int64()
  if x != truncated {
    return x.compare(truncated)
  }
  let whole = truncated.to_double()
  if whole == y {
    0
  } else {
    whole.compare(y)
  }
}

///|
/// The index uses one tag per component and self-delimiting byte lengths.
/// Unsigned LEB128 here is internal to the index, independent of wire order.
/// Integral reals in Int64 range share the integer tag (including both zeros).
fn append_key_cell(out : @buffer.Buffer, cell : Cell) -> Unit {
  match cell {
    Integer(x) => {
      out.write_byte(b'\x01')
      out.write_int64_be(x)
    }
    RealBits(bits) => {
      let x = bits.reinterpret_as_double()
      if x >= -9223372036854775808.0 && x < 9223372036854775808.0 {
        let integral = x.to_int64()
        if integral.to_double() == x {
          out.write_byte(b'\x01')
          out.write_int64_be(integral)
          return
        }
      }
      out.write_byte(b'\x02')
      out.write_uint64_be(bits)
    }
    Text(data) | Blob(data) => {
      out.write_byte(if cell is Text(_) { b'\x03' } else { b'\x04' })
      out.write_leb128(data.length().reinterpret_as_uint())
      out.write_bytesview(data)
    }
    // Both are rejected by validation before indexing.
    Null => out.write_byte(b'\x05')
    Undefined => out.write_byte(b'\x00')
  }
}

///|
/// Ordinals are part of the schema. A missing suffix starts at the
/// first column past the shorter header.
fn first_pk_mismatch(a : Bytes, b : Bytes) -> Int32? {
  let n = a.length().min(b.length())
  for i in 0..<n {
    if a[i] != b[i] {
      return Some(i)
    }
  }
  if a.length() == b.length() {
    None
  } else {
    Some(n)
  }
}

///|
/// An UPDATE may repeat an unchanged key or change only its storage.
/// Prefer the first component that actually moves the logical identity.
fn key_change_column(op : Op, columns : Array[Int32]) -> Int32? {
  guard op is Update(old~, new~) else { return None }
  let mut first = None
  for col in columns {
    if new[col] != Undefined {
      if old[col].compare_storage(new[col]) != 0 {
        return Some(col)
      }
      if first is None {
        first = Some(col)
      }
    }
  }
  first
}

///|
/// Original identity of a validated row. Patch deletes already carry the
/// compact key in column order, so this path never scans the table width.
fn row_key(table : Table, change : Change, columns? : Array[Int32]) -> Bytes {
  let out = @buffer.Buffer(capacity=9)
  match change.op {
    PatchDelete(key) =>
      for cell in key {
        append_key_cell(out, cell)
      }
    Insert(row) | Delete(row) | PatchUpdate(row) | Update(old=row, ..) => {
      let keys = match columns {
        Some(cols) => cols
        None => table.pk_columns()
      }
      for col in keys {
        append_key_cell(out, row[col])
      }
    }
  }
  out.to_bytes()
}

///|
/// Updated identity for T UPDATEs, original identity otherwise.
fn next_key(table : Table, change : Change, columns? : Array[Int32]) -> Bytes {
  guard change.op is Update(old~, new~) else {
    return row_key(table, change, columns?)
  }
  let out = @buffer.Buffer(capacity=9)
  let keys = match columns {
    Some(cols) => cols
    None => table.pk_columns()
  }
  for col in keys {
    append_key_cell(
      out,
      if new[col] is Undefined {
        old[col]
      } else {
        new[col]
      },
    )
  }
  out.to_bytes()
}
