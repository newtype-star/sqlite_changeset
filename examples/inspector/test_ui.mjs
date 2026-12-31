import assert from "node:assert/strict";
import { resolveObjectURL } from "node:buffer";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { aliasesDatabase, database } from "./samples.mjs";

// Pass the extracted static directory to check the actual offline archive.
const asset = name => process.argv[2]
  ? pathToFileURL(resolve(process.argv[2], name)) : new URL(name, import.meta.url);
await import(asset("engine.js"));
const { inspectSession, combineSessions, inspectorExamples, inspectInput, combineInputs,
  openWorkbench, resolveWorkbench, forgetWorkbench } = globalThis;

// Only the DOM operations used by inspector.js. Run the unmodified page script
// against the built engine, with real File, Blob and object URL handling.
let download, focused;
class Element {
  constructor(tag, className = "") {
    this.tag = tag;
    this.className = className;
    this.children = [];
  }
  get isConnected() { return this.root || Boolean(this.parent?.isConnected); }
  classList = {
    add: name => this.classList.toggle(name, true),
    remove: name => this.classList.toggle(name, false),
    toggle: (name, active) => {
      const classes = new Set(this.className.split(" ").filter(Boolean));
      if (active) classes.add(name);
      else classes.delete(name);
      this.className = [...classes].join(" ");
    },
  };
  addEventListener() {}
  setAttribute(name, value) {
    assert.notEqual(name.toLowerCase(), "style", "CSP blocks inline styles");
    this[name] = value;
  }
  get style() { assert.fail("CSP blocks inline styles"); }
  set style(_) { assert.fail("CSP blocks inline styles"); }
  set innerHTML(_) { assert.fail("Rendering database values as HTML"); }
  set textContent(text) { this.text = text; this.replaceChildren(); }
  get textContent() { return (this.text || "") + this.children.map(c => c.textContent).join(""); }
  replaceChildren(...nodes) {
    for (const child of this.children) child.parent = null;
    this.children = [];
    this.append(...nodes);
  }
  append(...nodes) {
    for (const node of nodes) node.parent = this;
    this.children.push(...nodes);
  }
  add(child) { this.append(child); return child; }
  createTHead() { return this.add(new Element("thead")); }
  createTBody() { return this.add(new Element("tbody")); }
  insertRow() { return this.add(new Element("tr")); }
  insertCell() { return this.add(new Element("td")); }
  querySelectorAll(selector) {
    const matches = [];
    for (const child of this.children) {
      if (child.tag === selector || (selector[0] === "." && child.className.split(" ").includes(selector.slice(1)))) {
        matches.push(child);
      }
      matches.push(...child.querySelectorAll(selector));
    }
    return matches;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0]; }
  focus() { focused = this; }
  click() {
    if (this.tag === "a") download = [this.download, resolveObjectURL(this.href), this.href];
    else this.onclick();
  }
}

const read = name => readFileSync(asset(name), "utf8");
const html = read("index.html");
assert.match(html, /style-src 'self' file:;/);
assert.match(html, /connect-src 'none'/);
assert.doesNotMatch(html, /<style\b|\bstyle\s*=|unsafe-inline|https?:\/\//i);
assert.doesNotMatch(read("inspector.css"), /@import|url\(/i);
const ids = new Map([...html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)]
  .map(([, tag, id]) => [id, new Element(tag)]));
for (const element of ids.values()) element.root = true;
const get = id => ids.get(id);
const template = html.match(/<template id="source">([\s\S]+?)<\/template>/)[1];
function cloneEditor() {
  const box = new Element("div");
  for (const [, tag, cls] of template.matchAll(/<(label|input|button|textarea|div)(?: class="([^"]+)")?/g)) {
    box.append(new Element(tag, cls));
  }
  return box;
}
get("source").content = { firstElementChild: { cloneNode: cloneEditor } };
get("policy").value = "abort";
let clock = 0, timerId = 0, opened = 0, decisions = 0;
const jobs = new Map();
function tick(ms = 100) {
  clock += ms;
  for (const [id, job] of jobs) if (job.at <= clock) {
    jobs.delete(id);
    job.fn();
  }
}
const ui = {
  navigator: { language: "zh-CN" },
  inspectInput, combineInputs, inspectorExamples, Blob, URL, Uint8Array, TextDecoder, TextEncoder,
  openWorkbench(...args) { opened++; return openWorkbench(...args); },
  resolveWorkbench(...args) { decisions++; return resolveWorkbench(...args); },
  forgetWorkbench,
  document: {
    getElementById: get, createElement: tag => new Element(tag),
    querySelector: () => ({ value: html.match(/name="mode" value="(\w+)" checked/)[1] }),
  },
  window: { addEventListener() {} },
  Option: class extends Element {
    constructor(title, value) { super("option"); this.textContent = title; this.value = value; }
  },
  setTimeout(fn, delay) {
    jobs.set(++timerId, { fn, at: clock + delay });
    return timerId;
  },
  clearTimeout(id) { jobs.delete(id); },
};
runInNewContext(read("inspector.js"), ui, { filename: "inspector.js" });

const box = (i = 0) => get("sources").children[i];
const view = get("view"), status = get("status");
const mode = value => get("operation").onchange({ target: { value } });
const choose = (id, value) => { get(id).value = value; get(id).onchange(); };
function checkFeedback(i, error) {
  const field = box(i).querySelector("textarea"), feedback = box(i).querySelector(".feedback");
  assert.equal(field["aria-describedby"], feedback.id);
  assert.equal(field["aria-invalid"], String(Boolean(error)));
  assert.equal(feedback.className.split(" ").includes("error"), Boolean(error));
  if (error) assert.match(feedback.textContent, error);
}
function edit(...entries) {
  entries.forEach((value, i) => {
    const field = box(i).querySelector("textarea");
    field.value = value;
    field.oninput();
  });
  tick();
}
async function drop(i, file) {
  box(i).ondrop({ preventDefault() {}, dataTransfer: { files: [file] } });
  await setImmediate();
  tick();
}
async function delayedDrop(i) {
  const read = Promise.withResolvers();
  await drop(i, { name: i ? "packet.bin" : "base.json", size: 1, arrayBuffer: () => read.promise });
  return async value => {
    if (value instanceof Error) read.reject(value);
    else read.resolve(new TextEncoder().encode(value).buffer);
    await setImmediate();
    tick();
  };
}
async function checkDownload(name, header, length, index = 0) {
  download = null;
  const button = view.querySelectorAll(".primary")[index];
  assert.ok(button, "No download for " + name + " · " + status.textContent);
  button.click();
  const [filename, blob] = download;
  assert.equal(filename, name);
  assert.equal(blob.type, "application/octet-stream");
  const data = new Uint8Array(await blob.arrayBuffer());
  assert.equal(data[0], header);
  if (length != null) assert.equal(data.length, length);
  return data;
}

assert.equal(get("setup").hidden, true);
assert.match(status.textContent, /3 pending/);
mode("inspect");
choose("example", 2);
await checkDownload("projected.patchset", 0x50, 22);
const [, t] = inspectorExamples.samples.inspect[2], [, p] = inspectorExamples.samples.inspect[3];
for (const operation of ["sequence", "merge"]) {
  mode(operation);
  if (operation === "merge") {
    assert.match(status.textContent, /Merge blocked/);
    assert.ok(!view.querySelector(".primary"));
    choose("policy", "local");
  }
  await checkDownload(operation + ".changeset", 0x54);
  edit(p, p);
  await checkDownload(operation + ".patchset", 0x50, 22);
  edit("0x", p);
  assert.match(box().querySelector(".feedback").textContent, /format inferred/);
  await checkDownload(operation + ".patchset", 0x50, 22);
  edit("0x", "0x");
  await checkDownload(operation + ".changeset", undefined, 0);
  if (operation === "sequence") {
    const patch = "5001017400";
    edit(patch + "1200030141", patch + "0900030141");
    await checkDownload("sequence.patchset", undefined, 0);
  }
  edit(t, p);
  assert.match(status.textContent, /FormatMismatch/);
  assert.ok(!view.querySelector(".primary"));
}

// Recover on the next edit after a thrown exception or malformed engine JSON.
for (const broken of [() => { throw Error("engine failed"); }, () => "{"]) {
  ui.combineInputs = broken;
  edit(t, t);
  assert.equal(status.className, "error");
  assert.match(status.textContent, /Could not combine/);
  assert.ok(!view.querySelector(".primary"));
  ui.combineInputs = combineInputs;
  edit(t, t);
  assert.equal(status.className, "");
  await checkDownload("merge.changeset", 0x54);
}

mode("inspect");
for (const [name, payload, expected] of [
  ["packet", new Uint8Array([255, 0]), "ff00"], ["packet", "AB", "4142"],
  ["bad.changeset", "AB", "4142"], ["bad.patchset", "54", "3534"],
  ["bad.bin", "0xAB", "30784142"], ["bad.hex", "ABC", "414243"],
  ["bad.txt", "0xGG", "30784747"], ["bad.hex", "AB", "AB"],
  ["bad.TXT", "A B\n", "AB"], ["packet", "0xAB", "AB"],
  ["packet", "AB CD\n", "ABCD"], ["packet", new Uint8Array([0, 255]), "00ff"],
]) {
  const file = new File([payload], name);
  await drop(0, file);
  assert.equal(box().querySelector("textarea").value, expected);
  assert.match(box().querySelector(".feedback").textContent, /InvalidHeader at byte 0/);
}
const picker = box().querySelector("input");
for (const payload of [Buffer.from(t, "hex"), t, "0x\n" + t]) {
  picker.files = [new File([payload], "packet")];
  picker.onchange();
  await setImmediate();
  tick();
  await checkDownload("projected.patchset", 0x50, 22);
}
await assert.rejects(ui.fileText(new File([new Uint8Array(65537)], "raw")), /64 KiB/);
await assert.rejects(ui.fileText(new File([" ".repeat(262145)], "large.txt")), /256 KiB/);
assert.equal(await ui.fileText(new File(["AB"], "packet", { type: "text/plain" })), "AB");
assert.equal(await ui.fileText(new File([], "empty.patchset")), "0x");
const full = "ab".repeat(65536);
assert.equal(await ui.fileText(new File([Buffer.from(full, "hex")], "raw")), full);
assert.equal(await ui.fileText(new File([" ab ".repeat(65536)], "full.hex")), full);
assert.throws(() => ui.bytes(full + "00"), /64 KiB/);

const key = n => "01" + BigInt(n).toString(16).padStart(16, "0");
const one = key(1), realOne = "023ff0000000000000";
const h = "540201007400", A = "030141", B = "030142";
const text = "<img src=x>\u202e\u061c";
const payload = Buffer.from(text);
edit(h + "1200" + one + "03" + payload.length.toString(16).padStart(2, "0") + payload.toString("hex"));
assert.ok(view.textContent.includes("<img src=x>\\u202e\\u061c"));
edit("540101" + payload.toString("hex") + "001200" + one);
for (const selector of [".scroll", "table"]) {
  assert.equal(view.querySelector(selector)["aria-label"], '"<img src=x>\\u202e\\u061c"');
}
for (const [bits, label] of [
  ["8000000000000000", "-0.0"], ["0000000000000000", "0"],
  ["7ff8000000000001", "NaN (0x7ff8000000000001)"], ["7ff8000000000002", "NaN (0x7ff8000000000002)"],
]) {
  edit(h + "1200" + one + "02" + bits);
  assert.ok(view.textContent.includes("REAL " + label));
}

mode("merge");
choose("policy", "local");
const comparison = () => view.querySelector(".compare").textContent;
// The opening quote puts the two surrogate pairs across offsets 64 and 160.
const longName = "a".repeat(62) + "😀" + "b".repeat(94) + "😀";
const insert = "54020100" + Buffer.from(longName).toString("hex") + "001200" + one;
edit(insert + A, insert + B);
assert.match(comparison(), /a{62}…/);
assert.match(view.textContent, /b{94}…/);
assert.ok(view.textContent.isWellFormed());
choose("policy", "abort");
for (const patch of [false, true]) {
  const header = patch ? "500201007400" : h;
  const replace = header + "0900" + one + (patch ? "" : A) + "1200" + realOne + A;
  const update = header + "1700" + one + (patch ? "" : A + "00") + B;
  edit(replace, update);
  assert.match(comparison(), /DELETE #0.*INSERT #1.*REAL 1/);
  edit(update, replace);
  assert.match(comparison(), /DELETE #0.*INSERT #1.*REAL 1/);
}
// Adjacent records with distinct keys can round to the same JavaScript Number.
const large = key(9007199254740993n), rounded = "024340000000000000";
const deletion = h + "0900" + large + A;
edit(deletion + "1200" + rounded + B, deletion);
assert.match(comparison(), /9007199254740993/);
assert.doesNotMatch(comparison(), /INSERT/);

// A compact patch delete must also match the second component of a composite key.
const composite = "500302000174000900" + one + A;
edit(composite + "1200" + realOne + "05" + B, composite);
assert.doesNotMatch(comparison(), /INSERT/);
edit(composite + "1200" + realOne + "05" + A, composite);
assert.match(comparison(), /DELETE #0.*INSERT #1.*REAL 1/);

// Only the remote preference makes the target collide with the deletion.
const single = "5401017400", move = single + "1700" + one;
edit(move + key(2) + "0900" + key(3), move + key(3));
choose("policy", "local");
assert.match(status.textContent, /Merged/);
choose("policy", "remote");
assert.match(status.textContent, /Merge blocked/);
assert.match(comparison(), /Same column, different values.*Baseline Mismatch/);

// Exercise the exports directly so UI validation cannot mask missing engine limits.
function rows(start, n, width) {
  return "54" + width.toString(16).padStart(2, "0") + "01" + "00".repeat(width - 1) + "7400" +
    Array.from({ length: n }, (_, i) => "1200" + key(start + i) + "05".repeat(width - 1)).join("");
}
const bytes = hex => new Uint8Array(Buffer.from(hex, "hex"));
const combine = (a, b, action) => JSON.parse(combineSessions(bytes(a), bytes(b), action));
for (const [input, expected] of [
  [rows(1, 129, 1), /128 changes/], [rows(1, 33, 64), /Cells, 2048/],
  ["5441", /Columns, 64/], [single.repeat(33), /Tables, 32/],
  [h + "1200" + one + "04848000" + "00".repeat(65536), /TotalBytes, 65536/],
]) {
  assert.match(JSON.parse(inspectInput(bytes(input), "auto", true)).error, expected);
  for (const action of ["sequence", "abort"]) {
    assert.match(combine(input, "", action).error, expected);
    assert.match(combine("", input, action).error, expected);
  }
}
for (const action of ["sequence", "abort"]) {
  const result = combine(rows(0, 128, 16), rows(128, 128, 16), action).result;
  assert.equal(result.tables[0].rows.length, 256);
}
for (const [input, expected] of [
  [rows(1, 257, 1), /256 changes/], [rows(1, 65, 64), /Cells, 4096/],
  ["5441", /Columns, 64/], [single.repeat(65), /Tables, 64/],
  [h + "1200" + one + "04888000" + "00".repeat(131072), /TotalBytes, 131072/],
]) assert.match(JSON.parse(inspectSession(bytes(input))).error, expected);
assert.equal(JSON.parse(inspectSession(bytes(rows(1, 256, 16)))).changes, 256);
mode("inspect");
edit(rows(1, 256, 16));
assert.match(status.textContent, /256 inserted/);
await drop(0, new File([], "empty.patchset"));
assert.match(view.textContent, /Patchset \(P\)/);
assert.ok(!view.querySelector(".primary"));
assert.equal(await ui.fileText(new File([new Uint8Array(131072)], "full.bin"), 2), "00".repeat(131072));
await assert.rejects(ui.fileText(new File([new Uint8Array(131073)], "full.bin"), 2), /128 KiB/);

const cases = inspectorExamples.samples.workbench;
const [, base, local, remote] = cases[0];
const controls = () => view.querySelectorAll(".choice");
function decide(i, value) {
  const select = controls()[i];
  assert.ok(select?.isConnected, `Missing choice ${i}. ${status.textContent}`);
  select.value = value;
  select.onchange();
  assert.equal(focused, controls()[i], "Keyboard focus lost after changing a decision");
  assert.ok(!select.isConnected);
}
function replayNotes(data) {
  const db = database();
  try {
    assert.equal(db.applyChangeset(data), true);
    return db.prepare("SELECT id, title, priority, hex(cover) FROM notes ORDER BY id").all().map(Object.values);
  } finally {
    db.close();
  }
}

// One pending control per issue. The initial render and every click do one
// reconciliation each, reusing the original inputs for every later decision.
mode("workbench");
assert.equal(controls().length, 3);
assert.match(view.textContent, /Whole row/);
assert.match(view.textContent, /Local · delete row/);
assert.ok(!view.querySelector(".primary"));
const before = [opened, decisions];
view.querySelector(".review-status").querySelector("button").click();
assert.equal(focused, controls()[0]);
const obsolete = controls()[0];
decide(0, "local");
obsolete.value = "remote";
obsolete.onchange();
assert.equal(controls()[0].value, "local");
decide(1, "remote");
assert.match(status.textContent, /1 pending/);
assert.ok(!view.querySelector(".primary"));
decide(2, "base");
assert.match(status.textContent, /0 pending/);
assert.match(view.textContent, /original shared baseline B/);
view.querySelector(".review-status").querySelector("button").click();
assert.equal(focused, view.querySelector(".primary"));
assert.deepEqual([opened, decisions], [before[0], before[1] + 3]);
const expected = [[7, "Field guide", 4, "4C45"], [12, "Archive", 3, ""]];
const oldDownload = view.querySelector(".primary");
assert.deepEqual(replayNotes(await checkDownload("from-base.changeset", 0x54)), expected);
const firstUrl = download[2];
assert.deepEqual(replayNotes(await checkDownload("from-base.patchset", 0x50, undefined, 1)), expected);
const secondUrl = download[2];
assert.ok(resolveObjectURL(firstUrl) && resolveObjectURL(secondUrl));
decide(1, "");
assert.equal(resolveObjectURL(firstUrl), undefined);
assert.equal(resolveObjectURL(secondUrl), undefined);
download = null;
oldDownload.click();
assert.equal(download, null);
assert.ok(!view.querySelector(".primary"));
decide(1, "remote");
decide(2, "local");
assert.deepEqual(replayNotes(await checkDownload("from-base.changeset", 0x54)), [expected[0]]);
const oldUrl = download[2];
const field = box(0).querySelector("textarea");
field.value = "[]";
field.oninput();
assert.equal(resolveObjectURL(oldUrl), undefined, "URL survived the input event until debounce");
assert.ok(!view.children.length);
tick(99);
assert.ok(!view.children.length);
tick(1);
assert.match(status.textContent, /Base.*version/);
checkFeedback(0, /version/);
box(0).querySelector(".clear").click();
checkFeedback(0);
assert.equal(box(0).querySelector(".feedback").textContent, "");
edit(base, "54", remote);
checkFeedback(1, /UnexpectedEof/);
edit(base, local, remote);
checkFeedback(1);
assert.match(status.textContent, /3 pending/);

choose("example", 1);
assert.equal(controls().length, 2);
assert.match(view.textContent, /NOCASE/);
assert.match(view.textContent, /DELETE \+ INSERT #0/);
assert.match(view.textContent, /Whole key/);
assert.match(view.textContent, /Local · 1 warning.*DuplicateTableGroup/);
decide(0, "local");
decide(1, "remote");
assert.match(view.textContent, /Remote · 1 warning.*DuplicateTableGroup/);
for (const [i, [name, tag]] of [["changeset", 0x54], ["patchset", 0x50]].entries()) {
  const data = await checkDownload("from-base." + name, tag, undefined, i);
  const db = aliasesDatabase();
  try {
    assert.equal(db.applyChangeset(data), true);
    assert.deepEqual(Object.values(db.prepare("SELECT k,v FROM aliases").get()), ["GUIDE", "Atlas"]);
  } finally {
    db.close();
  }
}

choose("example", 2);
assert.match(view.textContent, /branch baseline cannot be verified/);
assert.match(view.textContent, /Patchset 不含旧非键证据，无法认证分支基线/);
for (const [i, side] of ["remote", "local", "remote"].entries()) decide(i, side);
assert.equal(view.querySelectorAll(".primary").length, 1);
assert.deepEqual(replayNotes(await checkDownload("from-base.patchset", 0x50)),
  [[7, "Atlas", 2, "4C45"], [12, "Index", 3, ""]]);
choose("example", 3);
assert.equal(controls().length, 0);
assert.deepEqual(replayNotes(await checkDownload("from-base.changeset", 0x54)),
  [[7, "Field guide", 2, "00FF"], [12, "Archive", 3, ""]]);

// Explicit format hints, empty file metadata and expiry.
edit(base, "0x", "0x");
await checkDownload("from-base.changeset", undefined, 0);
const emptyUrl = download[2];
choose("format", "P");
assert.equal(resolveObjectURL(emptyUrl), undefined);
assert.match(view.textContent, /branch baseline cannot be verified/);
const emptyPatch = await checkDownload("from-base.patchset", undefined, 0);
assert.deepEqual(replayNotes(emptyPatch), [[7, "Draft", 1, "00FF"], [12, "Archive", 3, ""]]);
assert.ok(resolveObjectURL(download[2]));
tick(30000);
assert.equal(resolveObjectURL(download[2]), undefined);
choose("format", "auto");
await drop(1, new File([], "empty.PATCHSET"));
await checkDownload("from-base.patchset", undefined, 0);
await drop(2, new File([], "empty.changeset"));
assert.match(status.textContent, /FormatMismatch/);
checkFeedback(0);
checkFeedback(1, /FormatMismatch/);
checkFeedback(2, /FormatMismatch/);
assert.ok(!view.querySelector(".primary"));
choose("format", "P");
checkFeedback(1);
checkFeedback(2, /FormatMismatch/);
await drop(2, new File([], "empty.patchset"));
checkFeedback(2);
await checkDownload("from-base.patchset", undefined, 0);
choose("format", "T");
assert.match(status.textContent, /FormatMismatch/);
choose("format", "auto");
edit(base, t, p);
assert.match(status.textContent, /Remote.*FormatMismatch/);
checkFeedback(2, /FormatMismatch/);
edit(base, "0x", p);
await checkDownload("from-base.patchset", 0x50, 22);
choose("format", "T");
assert.ok(!view.querySelector(".primary"));
choose("format", "auto");
edit(base, t, t.replace("014100", "014300"));
assert.match(status.textContent, /Remote.*OldMismatch.*1/);
checkFeedback(2, /OldMismatch/);
assert.ok(!view.querySelector(".primary"));

// A pending baseline survives both log imports and a format switch.
const finishBase = await delayedDrop(0);
await Promise.all([drop(1, new File([local], "left.hex")), drop(2, new File([remote], "right.hex"))]);
choose("format", "T");
await finishBase(base);
assert.deepEqual([0, 1, 2].map(i => box(i).querySelector("textarea").value), [base, local, remote]);
assert.match(status.textContent, /3 pending/);
const failLocal = await delayedDrop(1);
choose("format", "auto");
await failLocal(Error("Read failed"));
checkFeedback(1, /Read failed/);

// A later intent invalidates slow reads, even in a still-connected editor.
const edited = await delayedDrop(1);
edit(base, local);
await edited(Error("Stale error"));
assert.equal(box(1).querySelector("textarea").value, local);
checkFeedback(1);
const cleared = await delayedDrop(1);
box(1).querySelector(".clear").click();
await cleared("x");
assert.equal(box(1).querySelector("textarea").value, "");
checkFeedback(1);
const slow = await delayedDrop(0);
await drop(0, new File([base], "base.json"));
await slow("[]");
assert.equal(box().querySelector("textarea").value, base);
const later = await delayedDrop(1);
choose("example", 3);
await later("x");
assert.equal(box(1).querySelector("textarea").value, cases[3][2]);
const held = box(1).querySelector("textarea");
held.value = "FF";
held.oninput();
const delayedRender = [...jobs.values()].find(job => job.at === clock + 100);
choose("example", 0);
const versionCount = opened;
delayedRender.fn();
assert.equal(opened, versionCount);
assert.match(status.textContent, /3 pending/);
await drop(0, new File([Uint8Array.of(0xc0, 0x80)], "base.json"));
assert.match(box().querySelector(".feedback").textContent, /valid UTF-8/);
assert.ok(!view.querySelector(".primary"));
await drop(0, new File([" ".repeat(1048577)], "huge.json"));
assert.match(box().querySelector(".feedback").textContent, /1 MiB/);
assert.ok(!view.children.length);
edit(base.padEnd(1048576), local, remote);
assert.match(status.textContent, /3 pending/);
edit(base + "é".repeat(524288), local, remote);
assert.match(box().querySelector(".feedback").textContent, /1 MiB/);
assert.ok(!view.children.length);
choose("example", 3);
await checkDownload("from-base.changeset", 0x54);
box(0).querySelector(".clear").click();
assert.equal(resolveObjectURL(download[2]), undefined);
tick();
assert.ok(!view.children.length);
assert.equal(focused, box(0).querySelector("textarea"));

const baseOf = (v, nn = [], key = ["i", "1"]) =>
  JSON.stringify([1, [["74", "0100", ["BINARY", "BINARY"], nn, false, [[key, v]]]]]);
const small = baseOf(["t", "41"]);
edit(small, h + "1700" + one + A + key(2) + B, "0x");
assert.match(view.textContent, /Local · 1 warning.*ExplicitNewKey · group 0 · row 0 · C0/);
assert.doesNotMatch(view.textContent, /Remote · 1 warning/);
const valid = baseOf(["i", "9223372036854775807"], [0, 1], ["i", "-9223372036854775808"]);
edit(valid, "0x", "0x");
await checkDownload("from-base.changeset", undefined, 0);
for (const invalid of [
  "null", "[1.0, []]", "[2, []]", "[1, [], null]", "[1, {}]", "[".repeat(5000) + "]".repeat(5000),
  small.replace("BINARY", "CUSTOM"), small.replace("0100", "01"),
  small.replace("74", "7z"), small.replace("false", "0"),
  small.replace("[]", "[1.0]"), small.replace("[]", "[1e0]"), small.replace("[]", "[-0]"),
  small.replace("[]", "[1,1]"), small.replace("[]", "[2]"),
  baseOf(["n"], [1]), baseOf(["n"], [], ["n"]), baseOf(["n", 0]),
  baseOf(["i", "9223372036854775808"]), baseOf(["i", "-9223372036854775809"]),
  baseOf(["i", "-0"]), baseOf(["i", "01"]), baseOf(["i", "+1"]), baseOf(["i", "1_0"]), baseOf(["i", 1]),
  baseOf(["r", "7ff8000000000001"]), baseOf(["r", "f".repeat(15)]),
  baseOf(["r", "z".repeat(16)]), baseOf(["t", "a"]), baseOf(["b", "xz"]),
  baseOf(["b", "00".repeat(262144)]),
]) {
  edit(invalid, "0x", "0x");
  assert.match(status.textContent, /Base/, invalid.slice(0, 90));
  assert.ok(!view.querySelector(".primary"));
}

// The logical snapshot fits 256 KiB; its hex encoding needs more than 512 KiB.
const wide = n => JSON.stringify([1, [["74", "01" + "00".repeat(15), Array(16).fill("BINARY"), [], false,
  Array.from({ length: n }, (_, i) => [["i", String(i)], ...Array(15).fill(["b", "be".repeat(30)])])]]]);
assert.ok(wide(512).length > 524288);
edit(wide(512), "0x", "0x");
await checkDownload("from-base.changeset", undefined, 0);
edit(wide(513), "0x", "0x");
assert.match(status.textContent, /512/);
assert.ok(!view.querySelector(".primary"));
const packetDelete = "5002010074000900" + one;
edit(baseOf(["b", "00".repeat(140000)]), packetDelete, "0x");
assert.match(status.textContent, /TotalBytes/);
assert.ok(!view.querySelector(".primary"));
edit(small, packetDelete, "0x");
await checkDownload("from-base.patchset", 0x50);

// Pending may temporarily exceed the baseline state budget. A rejected
// final choice must leave the user able to pick a smaller valid outcome.
const almostFull = JSON.stringify([1, [["74", "0100", ["BINARY", "BINARY"], [], false,
  Array.from({ length: 511 }, (_, i) => [["i", String(i + 1)], ["t", "41"]])]]]);
edit(almostFull, h + "0900" + one + A + "1200" + key(512) + B + "1200" + key(513) + B,
  h + "1700" + one + A + "00" + B);
assert.match(status.textContent, /1 pending/);
decide(0, "base");
assert.match(status.textContent, /Choice rejected.*RowLimit/);
assert.ok(!view.querySelector(".primary"));
assert.equal(controls()[0].value, "");
decide(0, "local");
await checkDownload("from-base.changeset", 0x54);

// Both key components are alternatives of one choice, even when they were
// changed on different sides. Declaration order is the reverse of wire order.
const compoundBase = JSON.stringify([1, [["74", "020100", ["NOCASE", "NOCASE", "BINARY"], [0, 1], false,
  [[["t", "61"], ["t", "62"], ["t", "76"]]]]]]);
const compoundPrefix = "5403020100740009000301610301620301761200";
edit(compoundBase, compoundPrefix + A + "03016203016c", compoundPrefix + "030161" + B + "030172");
assert.equal(controls().length, 2);
assert.match(controls()[0]["aria-label"], /whole primary key/);
decide(0, "local");
decide(1, "remote");
const compoundData = await checkDownload("from-base.changeset", 0x54);
const db = new DatabaseSync(":memory:");
try {
  db.exec("CREATE TABLE t(a COLLATE NOCASE,b COLLATE NOCASE,v,PRIMARY KEY(b,a)) WITHOUT ROWID;" +
    "INSERT INTO t VALUES ('a','b','v')");
  assert.equal(db.applyChangeset(compoundData), true);
  assert.deepEqual(Object.values(db.prepare("SELECT * FROM t").get()), ["A", "b", "r"]);
} finally {
  db.close();
}

// Numeric / RTRIM replacements are aligned in the engine before formatting.
for (const [beforeKey, afterKey, rawKey, rule] of [
  [one, realOne, ["i", "1"], "BINARY"],
  [A, "03024120", ["t", "41"], "RTRIM"],
  ["0303610078", "030341007a", ["t", "610078"], "NOCASE"],
]) {
  const replace = h + "0900" + beforeKey + A + "1200" + afterKey + B;
  edit(baseOf(["t", "41"], [], rawKey).replace("BINARY", rule), replace, "0x");
  assert.match(view.textContent, /DELETE \+ INSERT/);
  assert.equal(view.querySelectorAll(".review").length, 1);
  assert.deepEqual(await checkDownload("from-base.changeset", 0x54), bytes(replace));
}

// SQL NULL, empty values, invalid TEXT, Int64 and signed zero remain distinct.
const largeValue = baseOf(["r", "8000000000000000"], [], ["i", "9007199254740993"]);
edit(largeValue, h + "1700" + large + "02800000000000000000030261ff", "0x");
assert.match(view.textContent, /9007199254740993.*REAL -0.0.*TEXT x'61ff'/);
for (const [encoded, label] of [["05", "NULL"], ["0300", '""'], ["0400", "x''"]]) {
  edit(small, h + "1700" + one + A + "00" + encoded, "0x");
  assert.ok(view.textContent.includes(label));
}
const controlsText = "<script>\x00\x1f\x7f\x80\x9f\u061c\u200e\u200f\u202d\u202e\u2066\u2069";
const unsafe = Buffer.from(controlsText);
const unsafeHex = unsafe.toString("hex");
edit(small, h + "1700" + one + A + "0003" + unsafe.length.toString(16) + unsafeHex, "0x");
assert.doesNotMatch(view.textContent, /[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u202d\u202e\u2066\u2069]/);
assert.match(view.textContent, /<script>.*\\u007f\\u0080\\u009f\\u061c/);
const unsafeName = unsafeHex.replace("00", "01");
const rename = value => "54020100" + unsafeName + "001700" + one + A + "00" + value;
edit(small.replace("74", unsafeName), rename(B), rename("05"));
for (const selector of ["table", ".scroll", ".choice"]) {
  const label = view.querySelector(selector)["aria-label"];
  assert.match(label, /\\u007f.*\\u202e/);
  assert.doesNotMatch(label, /[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u202d\u202e\u2066\u2069]/);
}

// External callers cannot bypass the choice validator or mutate the cache
// through the original Uint8Arrays.
const lhs = bytes(local), rhs = bytes(remote);
assert.match(JSON.parse(openWorkbench(70, base.padEnd(1048577), lhs, rhs, "auto")).error, /1 MiB/);
assert.match(JSON.parse(openWorkbench(70, small, bytes(rows(1, 129, 1)), rhs, "auto")).error, /Local.*128 changes/);
const first = JSON.parse(openWorkbench(71, base, lhs, rhs, "auto"));
assert.equal(JSON.parse(resolveWorkbench(71, "[]".padEnd(262144))).pending, 3);
assert.match(JSON.parse(resolveWorkbench(71, "[]".padEnd(262145))).error, /262,144/);
lhs.fill(0);
rhs.fill(255);
const choices = first.conflicts.map(({ key }, i) => [key, ["local", "remote", "base"][i]]);
const resolveChoices = (version, list) => JSON.parse(resolveWorkbench(version, JSON.stringify(list)));
for (const list of [
  [choices[0], choices[0]], [["forged", "remote"]], [[choices[1][0], "replace"]],
  [...choices, choices[1]], ["wrong"],
]) {
  const rejected = resolveChoices(71, list);
  assert.match(rejected.error, /choice/);
  assert.equal(rejected.changeset, undefined);
}
assert.equal(resolveChoices(71, choices).pending, 0);
assert.match(resolveChoices(72, choices).error, /Expired/);
openWorkbench(72, base, bytes(local), bytes(remote), "auto");
assert.match(resolveChoices(72, choices).error, /expired/);
forgetWorkbench();
assert.match(resolveChoices(72, []).error, /Expired/);
tick(30000);
assert.equal(jobs.size, 0);
console.log("Inspector UI passed: 4 modes, 14 samples, SQLite T/P downloads, per-key and per-column decisions, strict JSON, CSP, stale inputs, URL revocation and limits.");
