"use strict";

if (globalThis.inspectorExamples && globalThis.inspectSession && globalThis.combineSessions) {
  start(globalThis.inspectorExamples);
}

function start({ sqlite, samples }) {
  const byId = id => document.getElementById(id);
  const view = byId("view"), status = byId("status"), picker = byId("example");
  const policy = byId("policy"), sources = byId("sources");
  const modes = {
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
  function choose(index) {
    state.index = index;
    state.entries = samples[mode][index].slice(1).map(value => ({ value }));
  }

  function load(operation, index) {
    mode = operation;
    state = modes[mode];
    if (index != null || !state.entries) choose(index ?? 0);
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
    field.value = entry.value;

    function edit(value, error = "") {
      state.index = picker.value = "";
      entry.value = value;
      entry.error = error;
      entry.reading = null;
      if (field.value !== value) field.value = value;
      view.replaceChildren(); // Invalidate stale download controls immediately.
      status.textContent = "Reading input…";
      feedback.textContent = "";
      clearTimeout(timer);
      timer = setTimeout(render, 100);
    }

    async function read(files) {
      if (files.length !== 1) return edit("", "Choose one file per input.");
      const source = files[0];
      edit("");
      entry.reading = source;
      try {
        const value = await fileText(source);
        if (box.isConnected && entry.reading === source) edit(value);
      } catch (error) {
        if (box.isConnected && entry.reading === source) edit("", error.message);
      }
    }

    field.oninput = () => edit(field.value);
    field.onpaste = event => {
      const pasted = event.clipboardData?.getData("text/plain");
      const remaining = field.value.length - (field.selectionEnd - field.selectionStart);
      if (pasted && remaining + pasted.length > 262144) {
        event.preventDefault();
        feedback.classList.add("error");
        feedback.textContent = "Paste ignored. Hex input would exceed 256 KiB.";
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

  function inspect(entry, i) {
    const box = sources.children[i], feedback = box.querySelector(".feedback");
    let data, error = entry.error;
    if (!error && entry.value.trim()) {
      try {
        const input = bytes(entry.value);
        data = { ...JSON.parse(inspectSession(input)), input };
        error = data.error;
      } catch (e) {
        error = e.message;
      }
    }
    box.querySelector("textarea").setAttribute("aria-invalid", String(Boolean(error)));
    feedback.classList.toggle("error", Boolean(error));
    const format = data?.bytes === 0 && mode !== "inspect"
      ? "Empty · format inferred" : data?.patch === null ? "P · Patchset" : "T · Changeset";
    feedback.textContent = error || (data
      ? `${format} · ${data.bytes} B · ${count(data.changes, "change")}`
      : "Waiting for input");
    return error ? null : data;
  }

  function render() {
    clearTimeout(timer);
    status.className = "";
    view.replaceChildren();
    const inputs = state.entries.map(inspect);
    if (inputs.some(data => !data)) {
      status.textContent = "Enter valid Session bytes in each input to see the result.";
      return;
    }
    const [a, b] = inputs;
    inputs.forEach((data, i) => {
      if (!data.warnings.length) return;
      const details = node("details", "", "notice warning");
      details.append(node("summary", state.labels[i] + " · " + count(data.warnings.length, "warning")));
      for (const text of data.warnings) details.append(node("p", text));
      view.append(details);
    });
    if (mode === "inspect") {
      status.textContent = `${count(a.tables.length, "table group")} · ${a.inserts} inserted · ${a.updates} updated · ${a.deletes} deleted · ${a.indirect} indirect`;
      view.append(projection(a));
      showTables(view, a.tables);
      return;
    }
    const action = mode === "merge" ? policy.value : "sequence";
    let report;
    try {
      report = JSON.parse(combineSessions(a.input, b.input, action));
    } catch (error) {
      status.textContent = "Could not combine inputs. " + error.message;
      status.className = "error";
      return;
    }
    if (report.error) {
      status.textContent = report.error;
      status.className = "error";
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

  byId("operation").onchange = event => load(event.target.value);
  picker.onchange = () => load(mode, Number(picker.value));
  policy.onchange = render;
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

function bytes(text) {
  if (text.length > 262144) throw Error("Hex input exceeds 256 KiB.");
  const hex = text.replace(/\s+/g, "").replace(/^0x/i, "");
  if (/[^a-f\d]/i.test(hex)) throw Error("Use hex digits 0–9 and A–F.");
  if (hex.length % 2) throw Error("Enter two digits for each byte.");
  if (hex.length > 131072) throw Error("Binary input exceeds 64 KiB.");
  return binary(hex);
}

function binary(hex) {
  const data = new Uint8Array(hex.length / 2);
  for (let i = 0; i < data.length; i++) data[i] = parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  return data;
}

async function fileText(file) {
  if (file.size > 262144) throw Error("File exceeds 256 KiB.");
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
  if (raw.length > 65536) throw Error("Binary input exceeds 64 KiB.");
  return Array.from(raw, n => n.toString(16).padStart(2, "0")).join("");
}

function count(n, name) { return n + " " + name + (n === 1 ? "" : "s"); }

// Make direction overrides visible in both text and accessible table names.
function visibleText(text) {
  return text.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g,
    char => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"));
}

function node(tag, text = "", cls = "") {
  const element = document.createElement(tag);
  element.className = cls;
  element.textContent = visibleText(text);
  return element;
}

function download(label, hex, name) {
  const button = node("button", label, "primary");
  button.onclick = () => {
    const link = node("a");
    link.href = URL.createObjectURL(new Blob([binary(hex)], { type: "application/octet-stream" }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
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
  const a = before[index], b = after[index];
  if (a == null && b == null) {
    td.append(node("span", "—", "empty"));
  } else if (key && (a == null || b == null)) {
    td.append(node("span", a ?? b, "value"));
  } else {
    if (a != null) td.append(node("del", "− " + a, "value removed"));
    if (b != null) td.append(node("ins", "+ " + b, "value added"));
  }
}

function compare(box, report) {
  if (!report.conflicts.length && !report.resolved.length) {
    box.append(node("p", "No overlapping edits.", "notice"));
    return;
  }
  const labels = {
    UpdateUpdateColumn: "Same column, different values",
    DisjointUpdateAutoMerged: "Different columns merged",
    UpdateDelete: "Update vs. delete",
    DeleteUpdate: "Delete vs. update",
    InsertInsert: "Competing inserts",
    ConvergentUpdateColumn: "Same change",
  };
  const body = tableView(box, "Normalized branch comparison",
    ["Finding", "Local", "Remote"].map(name => node("th", name)), "compare");
  for (const group of ["conflicts", "resolved"]) {
    for (const decision of report[group]) {
      const tr = body.insertRow();
      const finding = node("th", labels[decision.kind] || decision.kind.replace(/([a-z])([A-Z])/g, "$1 $2"),
        group === "conflicts" ? "conflict" : "resolved");
      finding.title = decision.kind;
      finding.scope = "row";
      const table = report.local[decision.localTable];
      const location = decision.column == null ? "" : " · C" + decision.column;
      finding.append(node("span", table.name.slice(0, 64) + location, "meta"));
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
