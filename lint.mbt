///|
/// Compatible accepts SQLite output that is not canonical. Strict rejects
/// extra wire forms before returning a partial model.
#derive(Eq, @debug.Debug)
pub(all) enum DecodeMode {
  Compatible
  Strict
}

///|
pub impl Show for DecodeMode with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
#derive(Eq, @debug.Debug)
pub(all) enum LintCode {
  NonMinimalLength
  EmptyTableName
  NonUtf8Name
  IrregularPrimaryKey
  EmptyTableGroup
  ExplicitNewKey
  KeyOnlyPatchUpdate
  DuplicateTableGroup
  MalformedModel(ErrorCode)
}

///|
pub impl Show for LintCode with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Only source-specific findings (e.g. overlong length prefixes) have a
/// byte offset. All other diagnostics describe the current model.
#derive(Eq, @debug.Debug)
pub struct LintWarning {
  code : LintCode
  offset : Int32?
  table_index : Int32
  change_index : Int32?
  column_index : Int32?
}

///|
pub impl Show for LintWarning with fn output(self, logger) {
  logger.write_string(@debug.to_string(self))
}

///|
/// Fold only ASCII A..Z, including when the surrounding bytes are not UTF-8.
fn fold_name(name : Bytes) -> Bytes {
  Bytes::makei(name.length(), i => {
    let b = name[i]
    if b >= 65 && b <= 90 {
      (b.to_int() + 32).to_byte()
    } else {
      b
    }
  })
}

///|
fn dense_keys(pk : Bytes, keys : Array[Int32]) -> Bool {
  let seen = Array::make(keys.length() + 1, false)
  for col in keys {
    let ordinal = pk[col].to_int()
    if ordinal > keys.length() || seen[ordinal] {
      return false
    }
    seen[ordinal] = true
  }
  true
}

///|
/// Report all audit findings for a compatible packet. Identical table names
/// are a rollback risk even when otherwise valid under Strict.
pub fn Batch::lint(self : Batch) -> Array[LintWarning] {
  // Source offsets cannot follow arbitrary edits. Ignore coordinates that
  // no longer exist and use Batch::new after reordering or replacing rows.
  let notes = self.length_notes.filter(note => {
    guard self.tables.get(note.table_index) is Some(table) else { return false }
    !(note.change_index is Some(i) && i >= table.changes.length()) &&
    !(note.column_index is Some(j) && j >= table.column_count())
  })
  ignore(validate_batch(self, Limits::unlimited())) catch {
    e => {
      notes.push({
        code: MalformedModel(e.code()),
        offset: None,
        table_index: e.table_index().unwrap_or(0),
        change_index: e.change_index(),
        column_index: e.column_index(),
      })
      return notes
    }
  }
  let seen : Map[Bytes, Bool] = Map([])
  for ti, t in self.tables {
    let base : LintWarning = {
      code: EmptyTableGroup,
      table_index: ti,
      change_index: None,
      column_index: None,
      offset: None,
    }
    let name = fold_name(t.raw_name)
    if seen.contains(name) {
      notes.push({ ..base, code: DuplicateTableGroup, })
    }
    seen[name] = true
    if t.raw_name.is_empty() {
      notes.push({ ..base, code: EmptyTableName, })
    }
    if !valid_utf8(t.raw_name) {
      notes.push({ ..base, code: NonUtf8Name, })
    }
    let keys = t.pk_columns()
    if !dense_keys(t.pk, keys) {
      notes.push({ ..base, code: IrregularPrimaryKey, })
    }
    if t.changes.is_empty() {
      notes.push(base)
    }
    for ri, change in t.changes {
      match change.op {
        Update(new~, ..) =>
          for col in keys {
            if !(new[col] is Undefined) {
              notes.push({
                ..base,
                code: ExplicitNewKey,
                change_index: Some(ri),
                column_index: Some(col),
              })
            }
          }
        PatchUpdate(row) => {
          let mut provided = false
          for i, cell in row {
            if !t.is_pk(i) && !(cell is Undefined) {
              provided = true
              break
            }
          }
          if !provided {
            notes.push({
              ..base,
              code: KeyOnlyPatchUpdate,
              change_index: Some(ri),
            })
          }
        }
        _ => ()
      }
    }
  }
  notes
}
