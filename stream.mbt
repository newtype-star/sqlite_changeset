///|
/// Push arbitrary byte views and then call finish once. The decoder retains
/// only the current table metadata, row and incomplete field. Events own
/// their data. A failure or finish closes the decoder permanently.
#derive(Eq, @debug.Debug)
struct StreamDecoder {
  reader : Reader
  mut closed : Bool
}

///|
pub impl Show for StreamDecoder with fn output(self, logger) {
  logger.write_string(
    "StreamDecoder(bytes=\{self.reader.consumed}, closed=\{self.closed})",
  )
}

///|
pub fn StreamDecoder::new(
  format? : Format,
  mode~ : DecodeMode = Compatible,
  limits~ : Limits = Limits::default(),
) -> StreamDecoder {
  { reader: Reader::new(format, mode, limits, streaming=true), closed: false, }
}

///|
/// Yield every completed header and row in this chunk. Empty input is
/// harmless. A missing suffix stays pending until finish is called.
pub fn StreamDecoder::push(
  self : StreamDecoder,
  chunk : BytesView,
) -> Array[StreamEvent] raise SessionError {
  if self.closed {
    raise self.reader.problem(StreamClosed, self.reader.consumed.to_int())
  }
  errdefer {
    self.closed = true
  }
  let out = []
  ignore(
    self.reader.feed(chunk, None, event => {
      out.push(event)
      true
    }),
  )
  out
}

///|
/// Verify there is no partial field or row, and return a single End event.
pub fn StreamDecoder::finish(
  self : StreamDecoder,
) -> Array[StreamEvent] raise SessionError {
  if self.closed {
    raise self.reader.problem(StreamClosed, self.reader.consumed.to_int())
  }
  self.closed = true
  self.reader.end_input()
  [End(offset=self.reader.consumed)]
}
