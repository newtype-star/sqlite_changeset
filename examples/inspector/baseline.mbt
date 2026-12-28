///|
/// Storage values use strings for both 64-bit payloads. Converting the
/// original number token to Double first would lose information.
fn baseline_cell(value : Json) -> @cs.Cell raise {
  match value {
    Array([String("n")]) => Null
    Array([String("i"), String(text)]) => {
      let error = Failure("Expected a decimal Int64.")
      guard text.length() <= 20 else { raise error }
      let n = @string.parse_int64(text, radix=10) catch { _ => raise error }
      guard n.to_string() == text || text == "-0" else { raise error }
      Integer(n)
    }
    Array([String("r"), String(raw)]) if raw.length() == 16 => {
      let mut bits = 0UL
      for byte in @hex.decode(raw) {
        bits = (bits << 8) | byte.to_uint64()
      }
      RealBits(bits)
    }
    Array([String("t"), String(raw)]) => Text(@hex.decode(raw))
    Array([String("b"), String(raw)]) => Blob(@hex.decode(raw))
    _ => raise Failure("Expected a tagged SQL cell (n, i, r, t or b).")
  }
}

///|
fn baseline_image(value : Json) -> @cs.TableImage raise {
  guard value
    is Array(
      [
        String(name),
        String(pk),
        Array(rules),
        Array(required),
        integer,
        Array(rows),
      ],
    ) else {
    raise Failure("Expected six fields per table.")
  }
  guard pk.length() <= 128 &&
    rules.length() * 2 == pk.length() &&
    required.length() <= rules.length() else {
    raise Failure("Expected one collation per column (up to 64).")
  }
  let header : @cs.Table = {
    raw_name: @hex.decode(name),
    pk: @hex.decode(pk),
    changes: [],
  }
  let integer_pk = match integer {
    True => true
    False => false
    _ => raise Failure("Expected a boolean integerPk flag.")
  }
  let collations = rules.mapi((i, rule) => {
    let collation = match rule {
      String("BINARY") => @cs.Collation::binary()
      String("NOCASE") => @cs.Collation::nocase()
      String("RTRIM") => @cs.Collation::rtrim()
      _ => raise Failure("Expected BINARY, NOCASE or RTRIM at column[\{i}].")
    }
    (i, collation)
  })
  let not_null = required.map(item => {
    guard item is Number(n, repr=Some(raw)) &&
      n >= 0 &&
      n < 64 &&
      n.to_int().to_string() == raw else {
      raise Failure("Expected a nonnegative integer column in notNull.")
    }
    n.to_int()
  })
  let data = rows.mapi((r, row) => {
    guard row is Array(values) && values.length() == rules.length() else {
      raise Failure("Wrong width at row[\{r}].")
    }
    values.mapi((c, v) => {
      baseline_cell(v) catch {
        e => raise Failure("row[\{r}] column[\{c}] · \{e}")
      }
    })
  })
  @cs.TableImage::new(header, rows=data, collations~, not_null~, integer_pk~)
}

///|
/// Retain numeric spellings: 1.0 and 1e0 are not integer column indices.
fn parse_baseline(raw : String) -> @cs.Snapshot raise {
  // Also bound direct calls to the bridge. Valid tokens in this schema
  // are ASCII; the file and editor paths check the actual UTF-8 length.
  guard raw.length() <= 1048576 else {
    raise Failure("Baseline exceeds 1 MiB.")
  }
  // RC3 bounds max_nesting_depth at 128 by default. The explicit argument
  // is deprecated. The array patterns below admit only six levels.
  let json = @json.parse(
    raw,
    preserve_number_repr=true,
    reject_duplicate_keys=true,
  ) catch {
    _ => raise Failure("Invalid baseline JSON or nesting exceeds 128.")
  }
  guard json is Array([Number(_, repr=Some("1")), Array(images)]) else {
    raise Failure("Expected [1, tables] for baseline version 1.")
  }
  guard images.length() <= 32 else { raise Failure("At most 32 tables.") }
  let mut total = 0
  let mut slots = 0
  let tables = images.mapi((i, image) => {
    if image is Array([_, _, Array(cols), _, _, Array(rows)]) {
      total += rows.length()
      guard total <= 512 && cols.length() <= 64 else {
        raise Failure("At most 512 rows and 64 columns.")
      }
      slots += rows.length() * cols.length()
      guard slots <= 8192 else { raise Failure("At most 8,192 cell slots.") }
    }
    baseline_image(image) catch {
      e => raise Failure("table[\{i}] · \{e}")
    }
  })
  @cs.Snapshot::new(
    tables,
    limits=@cs.Limits::new(
      max_bytes=262144,
      max_tables=32,
      max_columns=64,
      max_cells=8192,
    ),
    max_rows=512,
  )
}
