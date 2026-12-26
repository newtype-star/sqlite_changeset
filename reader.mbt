///|
/// The same state machine implements borrowed scans and incremental input.
/// Boundary is the only accepting state at EOF.
#derive(Eq, @debug.Debug)
priv enum Phase {
  Boundary
  Width
  Primary
  Name
  Indirect
  Tag
  Length
  Payload
}

///|
/// Only a field that crosses chunks needs a scratch buffer. Release the
/// buffer on completion instead of retaining the largest allocation forever.
#derive(@debug.Debug)
priv struct Scratch {
  mut buf : @buffer.Buffer
}

///|
impl Eq for Scratch with fn equal(a, b) {
  a.buf.view() == b.buf.view()
}

///|
fn Scratch::complete(self : Scratch, tail : BytesView) -> BytesView {
  if self.buf.is_empty() {
    return tail
  }
  self.buf.write_bytesview(tail)
  let result = self.buf.to_bytes()
  self.buf = @buffer.Buffer()
  result[:]
}

///|
#derive(Eq, @debug.Debug)
priv struct Reader {
  limits : Limits
  strict : Bool
  streaming : Bool
  mut format : Format?
  mut consumed : Int64
  mut phase : Phase
  scratch : Scratch
  mut var_start : Int32
  mut var_count : Int32
  mut var_value : Int32
  mut ti : Int32
  mut ri : Int32
  mut header_start : Int32
  mut name_start : Int32
  mut pk : Bytes
  mut keys : Array[Int32]
  mut row_start : Int32
  mut opcode : Byte
  mut indirect : Bool
  mut first : Array[Cell]
  mut second : Array[Cell]
  mut slots : Int32
  mut cells : Int32
  mut slot : Int32
  mut modified : Bool
  mut tag : Byte
  mut need : Int32
}

///|
fn Reader::new(
  format : Format?,
  mode : DecodeMode,
  limits : Limits,
  streaming~ : Bool = false,
) -> Reader {
  {
    limits,
    strict: mode == Strict,
    streaming,
    format,
    consumed: 0L,
    phase: Boundary,
    scratch: { buf: @buffer.Buffer(), },
    var_start: 0,
    var_count: 0,
    var_value: 0,
    ti: -1,
    ri: 0,
    header_start: 0,
    name_start: 0,
    pk: b"",
    keys: [],
    row_start: 0,
    opcode: 0,
    indirect: false,
    first: [],
    second: [],
    slots: 0,
    cells: 0,
    slot: 0,
    modified: false,
    tag: 0,
    need: 0,
  }
}

///|
fn Reader::clear_buffers(self : Reader) -> Unit {
  self.scratch.buf = @buffer.Buffer()
  self.first = []
  self.second = []
  self.pk = b""
  self.keys = []
}

///|
fn Reader::problem(
  self : Reader,
  code : ErrorCode,
  pos : Int32,
  row~ : Bool = false,
  col? : Int32,
) -> SessionError {
  SessionError(
    code~,
    offset=Some(pos),
    table_index=if self.ti >= 0 { Some(self.ti) } else { None },
    change_index=if row { Some(self.ri) } else { None },
    column_index=col,
    stream_offset=if self.streaming { Some(pos.to_int64()) } else { None },
  )
}

///|
fn Reader::column(self : Reader) -> Int32 {
  if self.opcode == 0x09 && self.format == Some(Patchset) {
    self.keys[self.slot]
  } else if self.slot >= self.pk.length() {
    self.slot - self.pk.length()
  } else {
    self.slot
  }
}

///|
fn Reader::begin_length(self : Reader, phase : Phase, start : Int32) -> Unit {
  self.phase = phase
  self.var_start = start
  self.var_count = 0
  self.var_value = 0
}

///|
fn Reader::length_error(self : Reader, code : ErrorCode) -> SessionError {
  if self.phase == Width {
    self.problem(code, self.var_start)
  } else {
    self.problem(code, self.var_start, row=true, col=self.column())
  }
}

///|
/// Return a value only on the terminating byte. A continuation can already
/// prove overflow even if no successor is available yet. SQLite's extended
/// ninth byte has eight data bits, unlike each of the earlier seven-bit groups.
fn Reader::length_byte(
  self : Reader,
  b : Byte,
  notes : Array[LintWarning]?,
) -> Int32? raise SessionError {
  if self.var_count == 0 && b == 0x80 {
    if self.strict {
      raise self.length_error(NonCanonicalVarint)
    }
    if notes is Some(out) {
      out.push({
        code: NonMinimalLength,
        offset: Some(self.var_start),
        table_index: self.ti,
        change_index: if self.phase == Length {
          Some(self.ri)
        } else {
          None
        },
        column_index: if self.phase == Length {
          Some(self.column())
        } else {
          None
        },
      })
    }
  }
  let last = self.var_count == 8
  let radix = if last { 256 } else { 128 }
  let g = b.to_int() & (radix - 1)
  if self.var_value > (0x7fffffff - g) / radix {
    raise self.length_error(VarintOverflow)
  }
  self.var_value = self.var_value * radix + g
  self.var_count += 1
  if last || b < 0x80 {
    return Some(self.var_value)
  }
  let next = if self.var_count == 8 { 256 } else { 128 }
  if self.var_value > 0x7fffffff / next {
    raise self.length_error(VarintOverflow)
  }
  None
}

///|
fn Reader::boundary(
  self : Reader,
  b : Byte,
  at : Int32,
) -> Unit raise SessionError {
  if b == 0x54 || b == 0x50 {
    if self.strict && self.ti >= 0 && self.ri == 0 {
      raise self.problem(EmptyGroup, at)
    }
    self.ti += 1
    self.ri = 0
    self.header_start = at
    let fmt : Format = if b == 0x54 { Changeset } else { Patchset }
    if self.format is Some(f) && f != fmt {
      raise self.problem(FormatMismatch, at)
    }
    if self.ti >= self.limits.max_tables {
      raise self.problem(
        LimitExceeded(Tables, self.limits.max_tables, self.ti + 1),
        at,
      )
    }
    self.format = Some(fmt)
    self.begin_length(Width, at + 1)
    return
  }
  if self.ti < 0 {
    raise self.problem(InvalidHeader, at)
  }
  let width = self.pk.length()
  let n = match b {
    0x12 => width
    0x09 =>
      if self.format == Some(Patchset) {
        self.keys.length()
      } else {
        width
      }
    0x17 => if self.format == Some(Changeset) { width * 2 } else { width }
    _ => raise self.problem(InvalidOperation, at, row=true)
  }
  if n > self.limits.max_cells - self.cells {
    raise self.problem(
      LimitExceeded(
        Cells,
        self.limits.max_cells,
        observed(self.cells.to_int64() + n.to_int64()),
      ),
      at,
      row=true,
    )
  }
  self.cells += n
  self.slots = n
  self.row_start = at
  self.opcode = b
  self.modified = false
  self.slot = 0
  self.phase = Indirect
}

///|
fn Reader::read_width(self : Reader, n : Int32) -> Unit raise SessionError {
  if n == 0 || n > 32767 {
    raise self.problem(InvalidColumns, self.var_start)
  }
  if n > self.limits.max_columns {
    raise self.problem(
      LimitExceeded(Columns, self.limits.max_columns, n),
      self.var_start,
    )
  }
  self.need = n
  self.phase = Primary
}

///|
fn Reader::read_pk(
  self : Reader,
  bytes : BytesView,
  next : Int32,
) -> Unit raise SessionError {
  self.pk = bytes.to_owned()
  self.keys = []
  for i in 0..<self.pk.length() {
    if self.pk[i] != 0 {
      self.keys.push(i)
    }
  }
  if self.keys.is_empty() ||
    self.keys.length() > 255 ||
    (self.strict && !dense_keys(self.pk, self.keys)) {
    raise self.problem(InvalidPrimaryKey, next - self.pk.length())
  }
  self.name_start = next
  self.phase = Name
}

///|
fn Reader::start_cell(
  self : Reader,
  b : Byte,
  at : Int32,
) -> Unit raise SessionError {
  let col = self.column()
  if b > 5 {
    raise self.problem(InvalidTag, at, row=true, col~)
  }
  let key = self.pk[col] != 0
  let after = self.slot >= self.pk.length()
  if self.strict && after && key && b != 0 {
    raise self.problem(InvalidUpdate, at, row=true, col~)
  }
  if field_problem(
      key~,
      complete=self.opcode != 0x17,
      after~,
      old_present=after && !(self.first[col] is Undefined),
      missing=b == 0,
      sql_null=b == 5,
    )
    is Some(code) {
    raise self.problem(code, at, row=true, col~)
  }
  if self.opcode == 0x17 &&
    b != 0 &&
    (after || (!key && self.format == Some(Patchset))) {
    self.modified = true
  }
  self.tag = b
}

///|
/// Complete one cell and emit a row immediately when all slots are present.
/// Neither this method nor a callback can make the reader retain earlier rows.
fn Reader::accept(
  self : Reader,
  cell : Cell,
  emit : (StreamEvent) -> Bool,
) -> Bool raise SessionError {
  if self.slot < self.pk.length() {
    self.first.push(cell)
  } else {
    self.second.push(cell)
  }
  self.slot += 1
  self.phase = Tag
  if self.slot != self.slots {
    return true
  }
  let op : Op = match self.opcode {
    0x12 => Insert(self.first)
    0x09 =>
      if self.format == Some(Changeset) {
        Delete(self.first)
      } else {
        PatchDelete(self.first)
      }
    _ => {
      if !self.modified && (self.format == Some(Changeset) || self.strict) {
        raise self.problem(InvalidUpdate, self.row_start, row=true)
      }
      if self.format == Some(Changeset) {
        Update(old=self.first, new=self.second)
      } else {
        PatchUpdate(self.first)
      }
    }
  }
  self.first = []
  self.second = []
  self.ri += 1
  self.phase = Boundary
  emit(
    Row(offset=self.row_start.to_int64(), change={
      indirect: self.indirect,
      op,
    }),
  )
}

///|
fn Reader::value(self : Reader, bytes : BytesView) -> Cell {
  if self.tag == 1 || self.tag == 2 {
    let mut bits = 0UL
    for i in 0..<8 {
      bits = (bits << 8) | bytes[i].to_uint64()
    }
    if self.tag == 1 {
      Integer(bits.reinterpret_as_int64())
    } else {
      RealBits(bits)
    }
  } else {
    let view = if self.streaming { bytes.to_owned()[:] } else { bytes }
    if self.tag == 3 {
      Text(view)
    } else {
      Blob(view)
    }
  }
}
