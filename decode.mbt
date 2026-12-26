///|
/// A table event carries metadata with an empty changes array. Row events
/// belong to the latest table. Offsets identify the marker, opcode or EOF.
#derive(Eq, @debug.Debug)
pub(all) enum StreamEvent {
  TableHeader(format~ : Format, table~ : Table, offset~ : Int64)
  Row(change~ : Change, offset~ : Int64)
  End(offset~ : Int64)
}

///|
pub impl Show for StreamEvent with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Consume as many complete items as possible. Sequential byte charging
/// ensures that a bad byte before the budget boundary wins for every split.
fn Reader::feed(
  self : Reader,
  input : BytesView,
  notes : Array[LintWarning]?,
  emit : (StreamEvent) -> Bool,
) -> Bool raise SessionError {
  self.limits.validate()
  let base = self.consumed.to_int()
  let end = input.length().min(self.limits.max_bytes - base)
  let mut pos = 0
  // On failure pos points to the byte that triggered the error, even
  // when its diagnostic refers back to the start of a field or row.
  defer {
    self.consumed += pos.to_int64()
  }
  while pos < end {
    let at = base + pos
    let b = input[pos]
    match self.phase {
      Boundary => self.boundary(b, at)
      Width | Length =>
        if self.length_byte(b, notes) is Some(n) {
          if self.phase == Width {
            self.read_width(n)
          } else if n == 0 {
            if !self.accept(self.value(b""), emit) {
              return false
            }
          } else {
            self.need = n
            self.phase = Payload
          }
        }
      Primary | Payload => {
        let count = self.need.min(end - pos)
        let piece = input[pos:pos + count]
        pos += count - 1
        self.need -= count
        if self.need != 0 {
          self.scratch.buf.write_bytesview(piece)
        } else {
          let all = self.scratch.complete(piece)
          if self.phase == Primary {
            self.read_pk(all, at + count)
          } else if !self.accept(self.value(all), emit) {
            return false
          }
        }
      }
      Name => {
        let start = pos
        while pos < end && input[pos] != 0 {
          pos += 1
        }
        if pos == end {
          self.scratch.buf.write_bytesview(input[start:pos])
          break
        }
        let name = self.scratch.complete(input[start:pos])
        if self.strict && (name.is_empty() || !valid_utf8(name)) {
          raise self.problem(InvalidName, self.name_start)
        }
        let table : Table = {
          raw_name: name.to_owned(),
          pk: self.pk,
          changes: [],
        }
        self.phase = Boundary
        if !emit(
            TableHeader(
              format=self.format.unwrap_or(Changeset),
              table~,
              offset=self.header_start.to_int64(),
            ),
          ) {
          return false
        }
      }
      Indirect => {
        if b > 1 {
          raise self.problem(InvalidIndirect, at, row=true)
        }
        self.indirect = b == 1
        self.phase = Tag
      }
      Tag => {
        self.start_cell(b, at)
        match b {
          0 | 5 =>
            if !self.accept(if b == 0 { Undefined } else { Null }, emit) {
              return false
            }
          1 | 2 => {
            self.need = 8
            self.phase = Payload
          }
          _ => self.begin_length(Length, at + 1)
        }
      }
    }
    pos += 1
  }
  if pos < input.length() {
    let limit = self.limits.max_bytes
    raise self.problem(
      LimitExceeded(TotalBytes, limit, observed(limit.to_int64() + 1L)),
      limit,
    )
  }
  true
}

///|
fn Reader::end_input(self : Reader) -> Unit raise SessionError {
  self.limits.validate()
  let at = self.consumed.to_int()
  match self.phase {
    Boundary =>
      if self.strict && self.ti >= 0 && self.ri == 0 {
        raise self.problem(EmptyGroup, at)
      }
    Tag | Length | Payload =>
      raise self.problem(UnexpectedEof, at, row=true, col=self.column())
    Indirect => raise self.problem(UnexpectedEof, at, row=true)
    _ => raise self.problem(UnexpectedEof, at)
  }
}

///|
/// Decode one packet. With no format assertion, an empty packet defaults
/// to Changeset. TEXT and BLOB views borrow the input until detached.
pub fn decode(
  input : BytesView,
  format? : Format,
  mode~ : DecodeMode = Compatible,
  limits~ : Limits = Limits::default(),
) -> Batch raise SessionError {
  decode_counted(input, format?, mode~, limits~).0
}

///|
fn decode_counted(
  input : BytesView,
  format? : Format,
  mode~ : DecodeMode,
  limits~ : Limits,
) -> (Batch, Int32) raise SessionError {
  let reader = Reader::new(format, mode, limits)
  let tables : Array[Table] = []
  let notes = []
  ignore(
    reader.feed(input, Some(notes), event => {
      match event {
        TableHeader(table~, ..) => tables.push(table)
        Row(change~, ..) => tables[tables.length() - 1].changes.push(change)
        End(..) => ()
      }
      true
    }),
  )
  reader.end_input()
  (
    { format: reader.format.unwrap_or(Changeset), tables, length_notes: notes, },
    reader.cells,
  )
}

///|
/// Visit a packet without constructing a Batch. Return false from the
/// callback to stop. A false result leaves the unvisited suffix unchecked.
pub fn visit(
  input : BytesView,
  consume : (StreamEvent) -> Bool,
  format? : Format,
  mode~ : DecodeMode = Compatible,
  limits~ : Limits = Limits::default(),
) -> Bool raise SessionError {
  let reader = Reader::new(format, mode, limits)
  if !reader.feed(input, None, consume) {
    return false
  }
  reader.end_input()
  consume(End(offset=reader.consumed))
}
