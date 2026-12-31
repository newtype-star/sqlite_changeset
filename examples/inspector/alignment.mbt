///|
/// All positions refer to the public net T diffs. A replacement retains its
/// DELETE coordinate and its new spelling resides in the corresponding state.
priv struct NetEdit {
  key : Array[@cs.Cell]
  location : Json
}

///|
fn edits(
  batch : @cs.Batch,
  name : Bytes,
  rules : Array[@cs.Collation],
) -> Array[NetEdit] {
  let result : Array[NetEdit] = []
  for group, table in batch.tables {
    if name != table.raw_name {
      continue
    }
    let mut i = 0
    while i < table.changes.length() {
      let (key, op, written, step) = match table.changes[i].op {
        Insert(v) => (v, "INSERT", [], 1)
        Delete(v) if replacement(table, v, i, rules~) =>
          (v, "DELETE + INSERT", [], 2)
        Delete(v) => (v, "DELETE", [], 1)
        Update(old~, new~) => (old, "UPDATE", new.map(v => v != Undefined), 1)
        PatchUpdate(_) | PatchDelete(_) => break
      }
      result.push({
        key,
        location: { "group": group, "row": i, "op": op, "written": written },
      })
      i += step
    }
    break
  }
  result
}

///|
/// Snapshot rows and net diffs both use the declared key order. Keep all
/// collation and numeric comparisons in MoonBit, before formatting values.
fn align_rows(base : @cs.Snapshot, rec : @cs.Reconciliation) -> Array[Json] {
  let tables = []
  let lhs = rec.local_state.tables()
  let remote = rec.remote_state.tables()
  let preview = rec.preview.tables()
  for t, image in base.tables() {
    let h = image.header
    let order = h.pk_order()
    let rules = Array::make(h.column_count(), @cs.Collation::binary())
    for pair in image.collations {
      rules[pair.0] = pair.1
    }
    fn compare(a : Array[@cs.Cell], b : Array[@cs.Cell]) -> Int32 {
      for c in order {
        let sign = compare_cell(a[c], b[c], rules[c])
        if sign != 0 {
          return sign
        }
      }
      0
    }
    fn state(data : @cs.TableImage, key : Array[@cs.Cell]) -> Json {
      match data.rows.binary_search_by(row => compare(row, key)) {
        Ok(i) => Json::array(data.rows[i].map(cell))
        Err(_) => Json::null()
      }
    }
    let left = edits(rec.local_diff, h.raw_name, rules)
    let right = edits(rec.remote_diff, h.raw_name, rules)
    let rows : Array[Json] = []
    let mut i = 0
    let mut j = 0
    while i < left.length() || j < right.length() {
      let sign = if i == left.length() {
        1
      } else if j == right.length() {
        -1
      } else {
        compare(left[i].key, right[j].key)
      }
      let key = if sign <= 0 { left[i].key } else { right[j].key }
      rows.push({
        "left": if sign <= 0 {
          left[i].location
        } else {
          Json::null()
        },
        "right": if sign >= 0 {
          right[j].location
        } else {
          Json::null()
        },
        "base": state(image, key),
        "local": state(lhs[t], key),
        "remote": state(remote[t], key),
        "preview": state(preview[t], key),
      })
      if sign <= 0 {
        i += 1
      }
      if sign >= 0 {
        j += 1
      }
    }
    if !rows.is_empty() {
      tables.push(
        Json::object({
          "name": Json::string(table_name(h)),
          "pk": Json::Json(h.pk.to_array().map(byte => byte.to_int())),
          "rules": Json::Json(rules.map(rule => Show::to_string(rule))),
          "rows": Json::array(rows),
        }),
      )
    }
  }
  tables
}
