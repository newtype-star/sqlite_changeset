///|
/// JS receives only plain display data and can never mutate the cache.
priv struct Inputs {
  version : Int32
  base : @cs.Snapshot
  left : @cs.Batch
  right : @cs.Batch
  local_warnings : Array[String]
  remote_warnings : Array[String]
}

///|
let cache : @ref.Ref[(Inputs, Map[String, Bool])?] = @ref.Ref(None)

///|
#export_name("forgetWorkbench")
pub fn forget_workbench() -> Unit {
  cache.val = None
}

///|
fn choice_key(version : Int32, item : @cs.Conflict) -> String {
  let l = item.local_change_index.unwrap_or(-1)
  let r = item.remote_change_index.unwrap_or(-1)
  let c = item.column_index.unwrap_or(-1)
  "\{version}/\{item.kind}/\{item.local_table_index}/\{l}/\{item.remote_table_index}/\{r}/\{c}"
}

///|
fn parse_choices(
  raw : String,
  known : Map[String, Bool],
) -> Map[String, @cs.Decision] raise {
  let bad = Failure("Unknown, duplicate or expired choice.")
  guard raw.length() <= 262144 else {
    raise Failure("Choice JSON exceeds 262,144 UTF-16 code units.")
  }
  guard @json.parse(raw) is Array(items) && items.length() <= known.length() else {
    raise bad
  }
  let choices : Map[String, @cs.Decision] = Map([])
  for item in items {
    guard item is Array([String(key), String(action)]) &&
      known.contains(key) &&
      !choices.contains(key) else {
      raise bad
    }
    choices[key] = match action {
      "local" => Local
      "remote" => Remote
      "base" => KeepBase
      _ => raise bad
    }
  }
  choices
}

///|
/// Verify the exact bytes, including the selected format for an empty log.
fn verified(
  base : @cs.Snapshot,
  expected : @cs.Snapshot,
  batch : @cs.Batch,
) -> Json raise {
  guard batch.summarize().changes <= 256 else {
    raise Failure("Export exceeds 256 changes.")
  }
  let limits = budget(2)
  let data = batch.encode()
  let decoded = @cs.decode(data, format=batch.format, limits~)
  guard base.apply(decoded, limits~).snapshot == expected else {
    raise Failure("Export replay differs from the preview.")
  }
  Json::string(@hex.encode(data))
}

///|
fn review(
  input : Inputs,
  choices : Map[String, @cs.Decision],
) -> (Json, Map[String, Bool]) raise {
  let rec = input.base.reconcile(
    input.left,
    input.right,
    decide=(_, item) => {
      choices.get(choice_key(input.version, item)).unwrap_or(Pending)
    },
    limits=budget(2),
  ) catch {
    OnBranch(remote~, cause~) => {
      let side = if remote { "Remote" } else { "Local" }
      raise Failure("\{side} · \{cause}")
    }
    e => raise e
  }
  let net = rec.local_diff.summarize().changes +
    rec.remote_diff.summarize().changes
  guard net <= 256 else { raise Failure("Net changes exceed 256 records.") }
  let mut changeset = Json::null()
  let mut patchset = Json::null()
  if rec.from_base is Some(batch) {
    if batch.format == Changeset {
      changeset = verified(input.base, rec.preview, batch)
      patchset = verified(input.base, rec.preview, batch.to_patchset())
    } else {
      patchset = verified(input.base, rec.preview, batch)
    }
  }
  let known : Map[String, Bool] = Map([])
  let conflicts : Array[Json] = rec.report.conflicts.map(item => {
    let key = choice_key(input.version, item)
    known[key] = true
    Json::object({ "key": Json::string(key), "issue": decision(item) })
  })
  let response : Json = {
    "tables": align_rows(input.base, rec),
    "pending": rec.pending,
    "conflicts": conflicts,
    "resolved": rec.report.resolved.map(decision),
    "net": net,
    "patch": input.left.format == Patchset,
    "localWarnings": input.local_warnings,
    "remoteWarnings": input.remote_warnings,
    "changeset": changeset,
    "patchset": patchset,
  }
  (response, known)
}

///|
fn open_inputs(
  version : Int32,
  baseline : String,
  first : Bytes,
  second : Bytes,
  hint : String,
) -> Json raise {
  let base = parse_baseline(baseline) catch {
    e => raise Failure("Base · \{e}")
  }
  let format = match format_hint(hint) {
    None if first.is_empty() => @cs.detect_format(second)
    other => other
  }
  let (left, _) = preview(first, format?) catch {
    e => raise Failure("Local · \{e}")
  }
  let (right, _) = preview(second, format=left.format) catch {
    e => raise Failure("Remote · \{e}")
  }
  let input : Inputs = {
    version,
    base,
    left: left.detach(),
    right: right.detach(),
    local_warnings: left.lint().map(warning),
    remote_warnings: right.lint().map(warning),
  }
  let (response, known) = review(input, Map([]))
  cache.val = Some((input, known))
  response
}

///|
#export_name("openWorkbench")
pub fn open_workbench(
  version : Int32,
  baseline : String,
  first : Bytes,
  second : Bytes,
  hint : String,
) -> String {
  forget_workbench()
  let response : Json = open_inputs(version, baseline, first, second, hint) catch {
    e => { "error": Show::to_string(e) }
  }
  response.stringify()
}

///|
#export_name("resolveWorkbench")
pub fn resolve_workbench(version : Int32, raw : String) -> String {
  let response : Json = try {
    guard cache.val is Some((input, known)) && version == input.version else {
      raise Failure("Expired inputs. Reopen this comparison.")
    }
    review(input, parse_choices(raw, known)).0
  } catch {
    e => { "error": Show::to_string(e) }
  }
  response.stringify()
}
