///|
/// Push arbitrary byte views and then call finish once. The decoder retains
/// only the current table metadata, row and incomplete field. Events own
/// their data. A failure or finish closes the decoder permanently.
/// StreamClosed reports the number of bytes accepted before the failure
/// or the total length after finish. The original error may point earlier.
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
fn StreamDecoder::ensure_open(self : StreamDecoder) -> Unit raise SessionError {
  if self.closed {
    let pos = self.reader.consumed
    raise SessionError(
      code=StreamClosed,
      offset=Some(pos.to_int()),
      stream_offset=Some(pos),
      table_index=None,
      change_index=None,
      column_index=None,
    )
  }
}

///|
fn StreamDecoder::close(self : StreamDecoder) -> Unit {
  self.closed = true
  self.reader.clear_buffers()
}

///|
/// Yield every completed header and row in this chunk. Empty input is
/// harmless. A missing suffix stays pending until finish is called.
pub fn StreamDecoder::push(
  self : StreamDecoder,
  chunk : BytesView,
) -> Array[StreamEvent] raise SessionError {
  self.ensure_open()
  errdefer self.close()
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
  self.ensure_open()
  defer self.close()
  self.reader.end_input()
  [End(offset=self.reader.consumed)]
}
