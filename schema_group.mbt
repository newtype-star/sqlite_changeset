///|
/// Compose consecutive, canonical transactions using the snapshot's
/// collations and constraints. No snapshot rows are retained. The group
/// checks supplied values, not actual row existence or old-value history.
/// Normalize explicit new-key updates with Snapshot::diff first.
pub fn Changegroup::with_schema(
  snapshot : Snapshot,
  limits~ : Limits = Limits::default(),
) -> Changegroup {
  let schemas = Map([])
  for name, i in snapshot.by_name {
    schemas[name] = snapshot.state[i].schema
  }
  { ..Changegroup::new(limits~), schemas: Some(schemas), }
}

///|
impl[T] @debug.Debug for RowTree[T] with fn to_repr(self) {
  @debug.Repr::literal("RowTree(size=\{self.size()})")
}

///|
/// The original changegroup API raises SessionError. Preserve physical
/// column coordinates even for compact patch keys.
fn ImageSchema::group_error(
  self : ImageSchema,
  err : ReplayError,
  ti : Int32,
  ri : Int32?,
) -> SessionError {
  match err {
    InvalidCollation(column_index~, ..)
    | UnsupportedNumber(column_index~, ..) =>
      session_error(
        if self.pk[column_index] != 0 {
          InvalidKey
        } else {
          InvalidField
        },
        table_index=ti,
        change_index?=ri,
        column_index~,
      )
    _ => session_error(InvalidUpdate, table_index=ti, change_index?=ri)
  }
}

///|
fn ImageSchema::group_key(
  self : ImageSchema,
  op : Op,
  ti : Int32,
  ri : Int32,
) -> ReadOnlyArray[Cell] raise SessionError {
  if op is Update(new~, ..) {
    for col in self.columns {
      if new[col] != Undefined {
        raise session_error(
          InvalidUpdate,
          table_index=ti,
          change_index=ri,
          column_index=col,
        )
      }
    }
  }
  let row = self.locator(op, ti, ri) catch {
    e => raise self.group_error(e, ti, Some(ri))
  }
  let compact = op is PatchDelete(_)
  if self.integer_pk {
    let col = self.columns[0]
    if !(row[if compact { 0 } else { col }] is Integer(_)) {
      raise session_error(
        InvalidKey,
        table_index=ti,
        change_index=ri,
        column_index=col,
      )
    }
  }
  if compact {
    return ReadOnlyArray::from_array(row)
  }
  for col in self.not_null {
    if row[col] is Null || (op is Update(new~, ..) && new[col] is Null) {
      raise session_error(
        InvalidField,
        table_index=ti,
        change_index=ri,
        column_index=col,
      )
    }
  }
  ReadOnlyArray::makei(self.columns.length(), i => row[self.columns[i]])
}

///|
/// Intern one stable locator per equivalence class. The ordered index never
/// supplies a stored value for the result: composition uses the actual rows.
/// A cancellation releases both indexes, and failed adds publish neither.
fn GroupEdit::add_scoped(
  self : GroupEdit,
  schema : ImageSchema,
  table : Table,
  incoming : Change,
  ordinal : Int32,
  ti : Int32,
  ri : Int32,
) -> Bool raise SessionError {
  let key = schema.group_key(incoming.op, ti, ri)
  let mut cancelled = false
  self.logical = self.logical.edit(
    stored => {
      schema.compare_key(
        key[:],
        stored[:],
        ti,
        compact=true,
        other_compact=true,
      ) catch {
        e => raise schema.group_error(e, ti, Some(ri))
      }
    },
    prior => {
      let locator = prior.unwrap_or(key)
      let out = @buffer.Buffer(capacity=9)
      for cell in locator {
        append_key_cell(out, cell)
      }
      cancelled = self.add(table, incoming, ordinal, ti, ri, out.to_bytes())
      if cancelled {
        None
      } else {
        Some(locator)
      }
    },
  )
  cancelled
}
