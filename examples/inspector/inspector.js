"use strict";

let inputVersion = 0;
const urls = new Set();
function revokeDownloads() {
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
}

if (globalThis.inspectorExamples && globalThis.inspectInput && globalThis.combineInputs &&
    globalThis.openWorkbench && globalThis.resolveWorkbench && globalThis.forgetWorkbench) {
  start(globalThis.inspectorExamples);
}

function start({ sqlite, samples }) {
  const byId = id => document.getElementById(id);
  const view = byId("view"), status = byId("status"), picker = byId("example");
  const policy = byId("policy"), sources = byId("sources"), format = byId("format");
  const modes = {
    workbench: {
      heading: "Review changes", labels: ["Base · JSON", "Local", "Remote"],
      hint: "Load the shared baseline and both logs. Choose a result for each disputed column, key or row.",
    },
    inspect: {
      heading: "Decoded changes", labels: ["Hex bytes"],
      hint: "Paste hex or drop a changeset (T) or patchset (P) file below.",
    },
    sequence: {
      heading: "Combined changes", labels: ["First", "Then"],
      hint: "Use two transactions in order. The second starts where the first ended. Both must use the same format.",
    },
    merge: {
      heading: "Branch comparison", labels: ["Local", "Remote"],
      hint: "Use two branches in the same format from a common baseline. Preferences affect only competing edits.",
    },
  };
  let mode, state, timer;
  const selections = new Map();
  function invalidate() {
    ++inputVersion;
    clearTimeout(timer);
    selections.clear();
    forgetWorkbench();
    revokeDownloads();
    view.replaceChildren();
    status.className = "";
    status.textContent = "Reading input…";
  }

  function choose(index) {
    state.index = index;
    state.format = "auto";
    state.entries = samples[mode][index].slice(1).map(value => ({ value }));
  }

  function load(operation, index) {
    invalidate();
    mode = operation;
    state = modes[mode];
    if (index != null || !state.entries) choose(index ?? 0);
    format.value = state.format;
    byId("schema").hidden = mode !== "workbench";
    byId("workspace").classList.toggle("workbench", mode === "workbench");
    byId("result-heading").textContent = state.heading;
    byId("resolution").hidden = mode !== "merge";
    byId("hint").textContent = state.hint;
    picker.replaceChildren(...samples[mode].map(([name], i) => new Option(name, i)));
    const custom = new Option("Custom input", "");
    custom.disabled = true;
    picker.add(custom);
    picker.value = state.index;
    sources.replaceChildren(...state.entries.map(editor));
    render();
  }

  function editor(entry, index) {
    const base = mode === "workbench" && index === 0;
    const scale = mode === "inspect" ? 2 : 1;
    const box = byId("source").content.firstElementChild.cloneNode(true);
    const field = box.querySelector("textarea"), file = box.querySelector("input");
    const label = box.querySelector("label"), feedback = box.querySelector(".feedback");
    const open = box.querySelector(".open"), clear = box.querySelector(".clear");
    field.id = label.htmlFor = "source-" + index;
    label.textContent = state.labels[index];
    feedback.id = field.id + "-message";
    field.setAttribute("aria-describedby", feedback.id);
    open.setAttribute("aria-label", "Open file for " + label.textContent);
    clear.setAttribute("aria-label", "Clear " + label.textContent);
    if (base) {
      field.placeholder = "Paste [1, tables] or drop baseline.json";
      file.accept = ".json,application/json";
    }
    field.value = entry.value;
    let readVersion = 0;

    function edit(value, error = "", declared = null) {
      if (!box.isConnected) return;
      ++readVersion;
      invalidate();
      const version = inputVersion;
      state.index = picker.value = "";
      entry.value = value;
      entry.error = error;
      entry.declared = declared;
      if (field.value !== value) field.value = value;
      setFeedback(index, "");
      timer = setTimeout(() => { if (version === inputVersion) render(); }, 100);
    }

    async function read(files) {
      if (files.length !== 1) return edit("", "Choose one file per input.");
      const source = files[0];
      edit("");
      const ticket = readVersion;
      try {
        const value = base ? await readBaseline(source) : await fileText(source, scale);
        const declared = !base && !source.size && (/\.patchset$/i.test(source.name)
          ? "P" : /\.changeset$/i.test(source.name) ? "T" : null);
        if (ticket === readVersion) edit(value, "", declared);
      } catch (error) {
        if (ticket === readVersion) edit("", error.message);
      }
    }

    field.oninput = () => edit(field.value);
    field.onpaste = event => {
      const pasted = event.clipboardData?.getData("text/plain");
      const remaining = field.value.length - (field.selectionEnd - field.selectionStart);
      if (pasted && remaining + pasted.length > (base ? 1048576 : 262144 * scale)) {
        event.preventDefault();
        feedback.classList.add("error");
        feedback.textContent = base ? "Paste ignored. Baseline would exceed 1 MiB."
          : `Paste ignored. Hex input would exceed ${256 * scale} KiB.`;
      }
    };
    clear.onclick = () => { edit(""); field.focus(); };
    open.onclick = () => file.click();
    file.onchange = () => { read(file.files); file.value = ""; };
    box.ondragover = event => {
      if (event.dataTransfer.types.includes("Files")) {
        event.preventDefault();
        box.classList.add("drag");
      }
    };
    box.ondragleave = () => box.classList.remove("drag");
    box.ondrop = event => {
      box.classList.remove("drag");
      if (event.dataTransfer.files.length) {
        event.preventDefault();
        read(event.dataTransfer.files);
      }
    };
    return box;
  }

  function inputFormat() {
    if (format.value !== "auto") return format.value;
    const declared = new Set(state.entries.map(x => x.declared).filter(Boolean));
    if (declared.size > 1) return null;
    return declared.values().next().value || "auto";
  }

  function setFeedback(i, text, invalid = false) {
    const box = sources.children[i], feedback = box.querySelector(".feedback");
    box.querySelector("textarea").setAttribute("aria-invalid", String(invalid));
    feedback.classList.toggle("error", invalid);
    feedback.textContent = visibleText(text);
  }

  function inspect(entry, i, hint) {
    const base = mode === "workbench" && !i;
    let data, error = entry.error;
    if (entry.declared && entry.declared !== hint) {
      error = hint ? `FormatMismatch · Empty file declares ${entry.declared}, expected ${hint}.`
        : "FormatMismatch · Empty files declare different formats.";
    }
    if (!error && entry.value.trim()) {
      try {
        if (base) {
          if (entry.value.length > 1048576) throw Error("Baseline exceeds 1 MiB.");
          const size = new TextEncoder().encode(entry.value).length;
          if (size > 1048576) throw Error("Baseline exceeds 1 MiB.");
          data = { input: entry.value, bytes: size };
        } else {
          const input = bytes(entry.value, mode === "inspect" ? 2 : 1);
          data = mode === "workbench" ? { input, bytes: input.length } :
            { ...JSON.parse(inspectInput(input, hint, mode !== "inspect")), input };
        }
        error = data.error;
      } catch (e) {
        error = e.message;
      }
    }
    entry.invalid = error;
    let label = "Waiting for input";
    if (data && !error) {
      const inferred = data.bytes === 0 && mode !== "inspect" && hint === "auto";
      const type = inferred ? "Empty · format inferred" : data.patch === null ? "P · Patchset" : "T · Changeset";
      label = mode === "workbench" ? `${base ? "UTF-8" : entry.declared || "Session"} · ${data.bytes} B`
        : `${type} · ${data.bytes} B · ${count(data.changes, "change")}`;
    }
    setFeedback(i, error || label, Boolean(error));
    return error ? null : data;
  }

  function problem(message) {
    status.textContent = visibleText(message);
    status.className = "error";
  }

  function showWarnings(i, warnings) {
    if (!warnings.length) return;
    const details = node("details", "", "notice warning");
    details.append(node("summary", state.labels[i] + " · " + count(warnings.length, "warning")));
    for (const text of warnings) details.append(node("p", text));
    view.append(details);
  }

  function render() {
    clearTimeout(timer);
    status.className = "";
    view.replaceChildren();
    const hint = inputFormat();
    const inputs = state.entries.map((entry, i) => inspect(entry, i, hint));
    if (inputs.some(data => !data)) {
      const bad = state.entries.findIndex(x => x.invalid);
      if (bad !== -1) return problem(state.labels[bad] + " · " + state.entries[bad].invalid);
      status.textContent = mode === "workbench" ? "Provide a baseline and two valid Session logs."
        : "Enter valid Session bytes in each input to see the result.";
      return;
    }
    if (mode === "workbench") {
      try {
        const [base, left, right] = inputs;
        const report = JSON.parse(openWorkbench(inputVersion, base.input, left.input, right.input, hint));
        if (report.error) {
          const error = report.error.replace(/^Failure: /, "");
          const i = ["Base", "Local", "Remote"].findIndex(label => error.startsWith(label + " · "));
          if (i !== -1) setFeedback(i, error, true);
          return problem(error);
        }
        for (const i of [1, 2]) {
          const type = report.patch ? "P · Patchset" : "T · Changeset";
          setFeedback(i, `${type} · ${inputs[i].bytes} B`);
        }
        showReview(report);
      } catch (error) {
        view.replaceChildren();
        problem("Could not open the workbench. " + error.message);
      }
      return;
    }
    const [a, b] = inputs;
    inputs.forEach((data, i) => showWarnings(i, data.warnings));
    if (mode === "inspect") {
      status.textContent = `${count(a.tables.length, "table group")} · ${a.inserts} inserted · ${a.updates} updated · ${a.deletes} deleted · ${a.indirect} indirect`;
      view.append(projection(a));
      showTables(view, a.tables);
      return;
    }
    const action = mode === "merge" ? policy.value : "sequence";
    let report;
    try {
      report = JSON.parse(combineInputs(a.input, b.input, action, hint));
    } catch (error) {
      problem("Could not combine inputs. " + error.message);
      return;
    }
    if (report.error) {
      problem(report.error);
    } else {
      const { result } = report;
      const total = result.error ? 0 : result.tables.reduce((n, table) => n + table.rows.length, 0);
      status.textContent = mode === "sequence"
        ? `${count(a.changes + b.changes, "input change")} → ${count(total, "output change")}`
        : `${count(report.conflicts.length, "conflict")} · ${report.resolved.length} automatic · ${result.error ? "Merge blocked" : "Merged"}`;
      if (mode === "merge") compare(view, report);
      if (result.error) {
        const hint = action === "abort"
          ? "Choose a preference to retry competing edits. Schema or baseline mismatches always block a merge."
          : "The selected preference cannot resolve this conflict.";
        view.append(node("p", `${result.error}. ${hint}`, "notice warning"));
      } else {
        const line = node("div", "", "line download");
        line.append(node("h3", `${count(total, "change")} · ${result.hex.length / 2} B`),
          download("Download result", result.hex, mode + "." + result.format));
        view.append(line);
        showTables(view, result.tables);
      }
    }
    inputs.forEach((data, i) => {
      const details = node("details");
      details.append(node("summary", state.labels[i] + " input · " + count(data.changes, "change")));
      details.addEventListener("toggle", () => showTables(details, data.tables), { once: true });
      view.append(details);
    });
  }

  function showReview(report, focusKey = null, error = "") {
    const version = inputVersion;
    view.replaceChildren();
    status.className = "";
    showWarnings(1, report.localWarnings);
    showWarnings(2, report.remoteWarnings);
    const automatic = report.resolved.length ? ` · ${report.resolved.length} auto-resolved` : "";
    status.textContent = `${report.pending} pending · ${count(report.conflicts.length, "conflict")}${automatic} · ${count(report.net, "net record")}`;
    if (error) problem("Choice rejected. Showing the previous preview. " + error);
    const controls = new Map();
    function control(item, label, options) {
      const select = node("select", "", "choice");
      select.setAttribute("aria-label", visibleText(label));
      for (const [value, title] of options) select.add(new Option(title, value));
      select.value = selections.get(item.key) || "";
      controls.set(item.key, select);
      select.onchange = () => {
        if (version !== inputVersion || !select.isConnected) return;
        revokeDownloads();
        const previous = selections.get(item.key);
        if (select.value) selections.set(item.key, select.value);
        else selections.delete(item.key);
        try {
          const next = JSON.parse(resolveWorkbench(version, JSON.stringify([...selections])));
          if (next.error) throw Error(next.error);
          showReview(next, item.key);
        } catch (cause) {
          if (previous) selections.set(item.key, previous);
          else selections.delete(item.key);
          showReview(report, item.key, cause.message);
        }
      };
      return select;
    }

    if (report.patch) {
      const notice = node("p",
        "Patchset (P) · Old non-key values are missing. The branch baseline cannot be verified. Confirm both logs started from this base.",
        "notice warning");
      if (globalThis.navigator?.language?.toLowerCase().startsWith("zh")) {
        const localized = node("span", " Patchset 不含旧非键证据，无法认证分支基线。");
        localized.lang = "zh-Hans";
        notice.append(localized);
      }
      view.append(notice);
    }
    const summary = node("div", "", "line review-status");
    if (report.pending) {
      summary.append(node("span", "Pending choices show the base value. Finish every choice to download."));
      const next = node("button", "Go to pending");
      next.onclick = () => [...controls.values()].find(select => !select.value)?.focus();
      summary.append(next);
    } else {
      summary.append(node("span", "Resolved · The exported bytes replay to the preview."));
      const jump = node("button", "Go to downloads");
      jump.onclick = () => view.querySelector(".primary")?.focus();
      summary.append(jump);
    }
    if (!error) view.append(summary);
    reviewTables(view, report, control);
    if (controls.size !== report.conflicts.length) {
      problem("Cannot align every decision with its net changes. Download blocked.");
    } else if (!report.pending && !error) {
      const output = node("div", "", "download");
      output.append(node("h3", "From base (B) → preview"),
        node("p", "Apply only to the original shared baseline B. Edited replicas need their own corrections.", "meta"));
      const buttons = node("div", "", "line downloads");
      for (const format of ["changeset", "patchset"]) {
        const hex = report[format];
        if (hex !== null) buttons.append(download(`Download ${format} · ${hex.length / 2} B`, hex, "from-base." + format));
      }
      output.append(buttons, node("p", "Patchset exports discard old non-key values.", "legend"));
      view.append(output);
    }
    if (focusKey) controls.get(focusKey)?.focus({ preventScroll: true });
  }

  byId("operation").onchange = event => load(event.target.value);
  picker.onchange = () => load(mode, Number(picker.value));
  policy.onchange = () => { invalidate(); render(); };
  format.onchange = () => { invalidate(); state.format = format.value; render(); };
  window.addEventListener("pagehide", revokeDownloads);
  for (const event of ["dragover", "drop"]) {
    window.addEventListener(event, e => {
      if (e.dataTransfer.types.includes("Files")) e.preventDefault();
    });
  }
  byId("version").textContent = "Examples generated by node:sqlite · SQLite " + sqlite;
  byId("workspace").hidden = false;
  load(document.querySelector("[name=mode]:checked").value);
  byId("setup").hidden = true;
}

function bytes(text, scale = 1) {
  if (text.length > 262144 * scale) throw Error(`Hex input exceeds ${256 * scale} KiB.`);
  const hex = text.replace(/\s+/g, "").replace(/^0x/i, "");
  if (/[^a-f\d]/i.test(hex)) throw Error("Use hex digits 0–9 and A–F.");
  if (hex.length % 2) throw Error("Enter two digits for each byte.");
  if (hex.length > 131072 * scale) throw Error(`Binary input exceeds ${64 * scale} KiB.`);
  return binary(hex);
}

function binary(hex) {
  const data = new Uint8Array(hex.length / 2);
  for (let i = 0; i < data.length; i++) data[i] = parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  return data;
}

async function readBaseline(file) {
  if (file.size > 1048576) throw Error("Baseline exceeds 1 MiB.");
  const raw = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(raw);
  } catch {
    throw Error("Baseline must be valid UTF-8.");
  }
}

async function fileText(file, scale = 1) {
  if (file.size > 262144 * scale) throw Error(`File exceeds ${256 * scale} KiB.`);
  if (!file.size) return "0x";
  const raw = new Uint8Array(await file.arrayBuffer());
  if (!/\.(changeset|patchset|bin)$/i.test(file.name)) {
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    } catch {
      // Invalid UTF-8 can still be a Session file.
    }
    // Ambiguous ASCII bytes (e.g. "AB") stay intact without a text hint or T/P header.
    if (text != null && (/\.(hex|txt)$/i.test(file.name) || /^text\//i.test(file.type) ||
        /^(0x|54|50)|\s/i.test(text))) {
      const hex = text.replace(/\s+/g, "").replace(/^0x/i, "");
      if (/^(?:[0-9a-f]{2})*$/i.test(hex)) return hex || "0x";
    }
  }
  if (raw.length > 65536 * scale) throw Error(`Binary input exceeds ${64 * scale} KiB.`);
  return Array.from(raw, n => n.toString(16).padStart(2, "0")).join("");
}

function count(n, name) { return n + " " + name + (n === 1 ? "" : "s"); }

function shorten(text, limit) {
  if (text.length <= limit) return text;
  // Bound text nodes even when one key holds nearly the entire input.
  const end = /[\uD800-\uDBFF]/.test(text[limit - 1]) ? limit - 1 : limit;
  return text.slice(0, end) + "… [preview shortened]";
}

function excerpt(text) { return shorten(text, 160); }

function reviewTables(box, report, control) {
  const byRow = new Map();
  for (const item of [...report.conflicts, ...report.resolved.map(issue => ({ issue }))]) {
    const c = item.issue;
    const id = [c.localTable, c.localRow, c.remoteTable, c.remoteRow].join("/");
    if (!byRow.has(id)) byRow.set(id, []);
    byRow.get(id).push(item);
  }
  if (!report.tables.length) box.append(node("p", "No net changes on either branch.", "notice"));
  for (const table of report.tables) {
    const group = node("section", "", "group review-group");
    const name = excerpt(table.name);
    const bar = node("div", "", "line");
    bar.append(node("h3", name), node("span", count(table.rows.length, "changed row"), "meta"));
    group.append(bar);
    table.rows.forEach((row, i) => {
      const { left, right } = row;
      const id = [left?.group, left?.row, right?.group, right?.row].join("/");
      const issues = byRow.get(id) || [];
      const choices = new Map(issues.filter(x => x.key).map(item => [item.issue.column, item]));
      const rowChoice = choices.get(null);
      const label = `${name} · row ${i + 1}`;
      const op = data => data ? `${data.op} #${data.row}` : "unchanged";
      const line = node("div", "", "line edit-header");
      line.append(node("span", `Row ${i + 1} · Local ${op(left)} · Remote ${op(right)}`, "meta"));
      const options = [["", "Pending"], ["local", "Local"], ["remote", "Remote"], ["base", "Keep base"]];
      if (rowChoice) {
        const rowOptions = options.map(([key, title]) => {
          if (key && !row[key]) title += row.base ? " · delete row" : " · no row";
          return [key, title];
        });
        const field = node("label", "Whole row · " + findingLabel(rowChoice.issue.kind), "row-choice");
        field.append(control(rowChoice, label + " · whole row", rowOptions));
        line.append(field);
      } else if (!choices.size) {
        const automatic = issues.find(item => item.issue.column == null);
        line.append(node("span", automatic ? findingLabel(automatic.issue.kind) : "Automatic", "auto"));
      }
      group.append(line);
      const body = tableView(group, label,
        ["Field", "Base", "Local", "Remote", "Preview", "Decision"].map(text => node("th", text)), "review");
      for (const [c, ordinal] of table.pk.entries()) {
        const choice = choices.get(c);
        const tr = body.insertRow(), th = node("th", "C" + c);
        th.scope = "row";
        if (ordinal) th.append(node("span", "PK" + ordinal, "pk"));
        if (table.rules[c].toUpperCase() !== "BINARY") th.append(node("span", table.rules[c].toUpperCase(), "rule"));
        tr.append(th);
        if (choice) tr.className = "disputed";
        for (const side of ["base", "local", "remote", "preview"]) {
          const td = tr.insertCell(), source = row[side];
          td.setAttribute("data-state", side);
          if (!source) {
            td.append(node("span", row.base ? "Deleted" : "No row", row.base ? "removed" : "empty"));
          } else {
            const changed = !row.base || source[c] !== row.base[c];
            td.append(node("span", excerpt(source[c]), changed ? "value changed" : "value"));
            const edit = side === "local" ? left : side === "remote" ? right : null;
            if (edit?.written[c] === false && !ordinal) td.append(node("span", "Not supplied", "rule"));
          }
        }
        const decision = tr.insertCell();
        decision.className = "pick";
        if (choice) {
          if (ordinal) decision.append(node("span", "Whole key", "rule"));
          const target = ordinal ? "whole primary key" : "column " + c;
          decision.append(control(choice, label + " · " + target, options));
        } else {
          const linked = ordinal && [...choices.keys()].some(k => k != null && table.pk[k]);
          const auto = issues.some(x => !x.key && x.issue.column === c);
          const text = rowChoice ? "Whole row" : linked ? "Whole key" : auto ? "Agreed" : "Auto";
          decision.append(node("span", text, "meta"));
        }
      }
    });
    box.append(group);
  }
  if (report.tables.length) box.append(node("p",
    "C = column index · PK = key order · # = net change index · NULL = SQL null · \"\" = empty text · x'' = empty blob. “Not supplied” keeps the base value.",
    "legend"));
}

// Make direction overrides visible in both text and accessible table names.
function visibleText(text) {
  return text.replace(/[\x00-\x1f\x7f-\x9f\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g,
    char => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"));
}

function node(tag, text = "", cls = "") {
  const element = document.createElement(tag);
  element.className = cls;
  element.textContent = visibleText(text);
  return element;
}

function download(label, hex, name) {
  const version = inputVersion;
  const button = node("button", label, "primary");
  button.onclick = () => {
    if (!button.isConnected || version !== inputVersion) return;
    const link = node("a");
    link.href = URL.createObjectURL(new Blob([binary(hex)], { type: "application/octet-stream" }));
    urls.add(link.href);
    link.download = name;
    link.click();
    setTimeout(() => { if (urls.delete(link.href)) URL.revokeObjectURL(link.href); }, 30000);
  };
  return button;
}

function projection(data) {
  if (data.patch === null) return node("p",
    "Patchset (P) · Old non-key values are unavailable. A patchset cannot be inverted.", "notice");
  const box = node("div", "", "projection"), line = node("div", "", "line");
  const saved = data.bytes - data.patchBytes;
  const percent = data.bytes ? (100 * saved / data.bytes).toFixed(1) : 0;
  line.append(node("h3", `T ${data.bytes} B → P ${data.patchBytes} B`),
    download("Download patchset", data.patch, "projected.patchset"));
  const bar = node("progress");
  bar.max = data.bytes || 1;
  bar.value = data.patchBytes;
  bar.setAttribute("aria-label", "Bytes retained in patchset");
  box.append(line, bar, node("p",
    `Save ${count(saved, "byte")} (${percent}%) · ${count(data.dropped, "old value")} discarded`));
  return box;
}

function tableView(box, caption, headers, cls = "") {
  caption = visibleText(caption);
  const scroll = node("div", "", "scroll");
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", caption);
  const table = node("table", "", cls), head = table.createTHead().insertRow();
  for (const header of headers) {
    header.scope = "col";
    head.append(header);
  }
  table.setAttribute("aria-label", caption);
  scroll.append(table);
  box.append(scroll);
  return table.createTBody();
}

function showTables(box, tables) {
  if (!tables.length) {
    box.append(node("p", "Empty batch · No changes remain.", "notice"));
    return;
  }
  tables.forEach(({ name, pk, rows }, i) => {
    name = excerpt(name);
    const group = node("div", "", "group"), line = node("div", "", "line");
    line.append(node("h3", name), node("span",
      `Group ${i} · ${count(pk.length, "column")} · ${count(rows.length, "change")}`, "meta"));
    group.append(line);
    const headers = pk.map((ordinal, index) => {
      const th = node("th", "C" + index);
      if (ordinal) th.append(node("span", "PK" + ordinal, "pk"));
      return th;
    });
    const body = tableView(group, name, [node("th", "Change"), ...headers]);
    rows.forEach((row, index) => {
      const tr = body.insertRow(), header = node("th");
      header.scope = "row";
      header.append(node("span", "#" + index + " ", "meta"),
        node("span", row.op, "op " + row.op));
      if (row.indirect) header.append(node("div", "Indirect", "meta"));
      tr.append(header);
      pk.forEach((key, col) => values(tr.insertCell(), row, col, key));
    });
    box.append(group);
  });
  box.append(node("p", "C = column index · PK = key ordinal · − old · + new · — absent · NULL = SQL null. Session bytes omit column names.", "legend"));
}

// Changes are already decoded by MoonBit. Treat all database text as plain text.
function values(td, { before, after }, index, key) {
  const a = before[index] == null ? null : excerpt(before[index]);
  const b = after[index] == null ? null : excerpt(after[index]);
  if (a == null && b == null) {
    td.append(node("span", "—", "empty"));
  } else if (key && (a == null || b == null)) {
    td.append(node("span", a ?? b, "value"));
  } else {
    if (a != null) td.append(node("del", "− " + a, "value removed"));
    if (b != null) td.append(node("ins", "+ " + b, "value added"));
  }
}

function findingLabel(kind) {
  const labels = {
    UpdateUpdateColumn: "Same column, different values",
    DisjointUpdateAutoMerged: "Different columns merged",
    UpdateDelete: "Update vs. delete",
    DeleteUpdate: "Delete vs. update",
    InsertInsert: "Competing inserts",
    ConvergentUpdateColumn: "Same change",
  };
  return labels[kind] || kind.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function compare(box, report) {
  if (!report.conflicts.length && !report.resolved.length) {
    box.append(node("p", "No overlapping edits.", "notice"));
    return;
  }
  const body = tableView(box, "Normalized branch comparison",
    ["Finding", "Local", "Remote"].map(name => node("th", name)), "compare");
  for (const group of ["conflicts", "resolved"]) {
    for (const decision of report[group]) {
      const tr = body.insertRow();
      const finding = node("th", findingLabel(decision.kind),
        group === "conflicts" ? "conflict" : "resolved");
      finding.title = decision.kind;
      finding.scope = "row";
      const table = report.local[decision.localTable];
      const location = decision.column == null ? "" : " · C" + decision.column;
      finding.append(node("span", shorten(table.name, 64) + location, "meta"));
      tr.append(finding);
      for (const side of ["local", "remote"]) {
        const data = report[side][decision[side + "Table"]];
        const index = decision[side + "Row"], row = data.rows[index], td = tr.insertCell();
        if (!row) {
          td.append(node("span", `${data.pk.length} columns · PK [${data.pk.join(", ")}]`));
          continue;
        }
        compareRow(td, data, index, decision.column);
        if (row.replacement) compareRow(td, data, index + 1, decision.column);
      }
    }
  }
}

function compareRow(td, data, index, column) {
  const row = data.rows[index];
  td.append(node("span", row.op + " #" + index, "op " + row.op));
  data.pk.forEach((key, col) => {
    if (column != null && col !== column && !key) return;
    if (row.before[col] == null && row.after[col] == null) return;
    const line = node("div");
    line.append(node("span", "C" + col + (key ? " · PK" + key : ""), "meta"));
    values(line, row, col, key);
    td.append(line);
  });
}
