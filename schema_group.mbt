///|
/// Compose consecutive, canonical transactions using the snapshot's
/// collations and constraints. No snapshot rows are retained. The group
/// checks supplied values, not actual row existence or old-value history.
/// Normalize explicit new-key updates with Snapshot::diff first.
/// In P, a collated TEXT or untyped numeric locator cannot prove the
/// original key's representation. Retain a subsequent insert in full.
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
/// A rowid is always an integer here. A BINARY text or a blob has exactly
/// one representation per key. For the other cases retain the replacement
/// conservatively, without retaining or querying the snapshot's rows.
fn ImageSchema::may_alias(self : ImageSchema, keys : Array[Cell]) -> Bool {
  if !self.integer_pk {
    for i, key in keys {
      if key is Integer(_) ||
        key is RealBits(_) ||
        (key is Text(_) && self.rules[self.columns[i]] != Binary) {
        return true
      }
    }
  }
  false
}

///|
/// Use a fixed-width token for the legacy composition index and keep the
/// latest equivalent key for searches. A long RTRIM spelling need not be
/// re-encoded and hashed for every subsequent one-byte locator.
#derive(Eq)
priv struct GroupLocator {
  key : ReadOnlyArray[Cell]
  token : Bytes
}

///|
/// The ordered index never supplies a stored value for the result.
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
        stored.key[:],
        ti,
        compact=true,
        other_compact=true,
      ) catch {
        e => raise schema.group_error(e, ti, Some(ri))
      }
    },
    prior => {
      let token = match prior {
        Some(item) => item.token
        None => {
          let out = @buffer.Buffer(capacity=4)
          out.write_int_be(ordinal)
          out.to_bytes()
        }
      }
      cancelled = self.add(table, incoming, ordinal, ti, ri, token)
      if cancelled {
        None
      } else {
        Some({ key, token, })
      }
    },
    ambiguous?=schema.custom_key.map(_ => {
      (a, b) => {
        raise session_error(
          InvalidKey,
          table_index=ti,
          change_index=ri,
          column_index=schema.suspect_column(a.key, b.key, compact=true),
        )
      }
    }),
  )
  cancelled
}
