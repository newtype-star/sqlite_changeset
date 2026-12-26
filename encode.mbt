///|
/// SQLite writes the most significant seven-bit group first.
fn write_length(buf : @buffer.Buffer, n : Int32) -> Unit {
  let mut shift = (varint_size(n) - 1) * 7
  while shift > 0 {
    buf.write_byte(((n >> shift) | 0x80).to_byte())
    shift -= 7
  }
  buf.write_byte((n & 0x7f).to_byte())
}

///|
fn write_record(buf : @buffer.Buffer, row : Array[Cell]) -> Unit {
  for cell in row {
    match cell {
      Undefined => buf.write_byte(0)
      Null => buf.write_byte(5)
      Integer(x) => {
        buf.write_byte(1)
        buf.write_int64_be(x)
      }
      RealBits(bits) => {
        buf.write_byte(2)
        buf.write_uint64_be(bits)
      }
      Text(bytes) | Blob(bytes) => {
        buf.write_byte(if cell is Text(_) { 3 } else { 4 })
        write_length(buf, bytes.length())
        buf.write_bytesview(bytes)
      }
    }
  }
}

///|
/// Revalidate the model and write canonical (shortest) length prefixes.
/// Raw primary-key ordinals, names, value bytes and floating bits are preserved.
#as_free_fn
pub fn Batch::encode(self : Batch) -> Bytes raise SessionError {
  let (size, _) = validate_batch(self, Limits::unlimited())
  let buf = @buffer.Buffer(capacity=size)
  for table in self.tables {
    buf.write_byte(if self.format == Changeset { 0x54 } else { 0x50 })
    write_length(buf, table.column_count())
    buf.write_bytesview(table.pk)
    buf.write_bytesview(table.raw_name)
    buf.write_byte(0)
    for change in table.changes {
      let opcode : Byte = match change.op {
        Insert(_) => 0x12
        Delete(_) | PatchDelete(_) => 0x09
        Update(..) | PatchUpdate(_) => 0x17
      }
      buf.write_byte(opcode)
      buf.write_byte(if change.indirect { 1 } else { 0 })
      match change.op {
        Insert(row) | Delete(row) | PatchDelete(row) | PatchUpdate(row) =>
          write_record(buf, row)
        Update(old~, new~) => {
          write_record(buf, old)
          write_record(buf, new)
        }
      }
    }
  }
  buf.to_bytes()
}
