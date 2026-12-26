import assert from "node:assert/strict";
import { resolveObjectURL } from "node:buffer";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { runInNewContext } from "node:vm";
import "./engine.js";

const { inspectSession, combineSessions, inspectorExamples } = globalThis;

// Only the DOM operations used by inspector.js. Run the unmodified page script
// against the built engine, with real File, Blob and object URL handling.
let download;
class Element {
  constructor(tag, className = "") {
    this.tag = tag;
    this.className = className;
    this.children = [];
  }
  isConnected = true;
  classList = { add() {}, remove() {}, toggle() {} };
  addEventListener() {}
  setAttribute(name, value) { this[name] = value; }
  set innerHTML(_) { assert.fail("Rendering database values as HTML"); }
  set textContent(text) { this.text = text; this.children = []; }
  get textContent() { return (this.text || "") + this.children.map(c => c.textContent).join(""); }
  replaceChildren(...nodes) { this.children = nodes; }
  append(...nodes) { this.children.push(...nodes); }
  add(child) { this.append(child); return child; }
  createTHead() { return this.add(new Element("thead")); }
  createTBody() { return this.add(new Element("tbody")); }
  insertRow() { return this.add(new Element("tr")); }
  insertCell() { return this.add(new Element("td")); }
  querySelector(selector) {
    for (const child of this.children) {
      if (child.tag === selector || "." + child.className === selector) return child;
      const nested = child.querySelector(selector);
      if (nested) return nested;
    }
  }
  click() {
    if (this.tag === "a") download = [this.download, resolveObjectURL(this.href)];
    else this.onclick();
  }
}

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");
const html = read("index.html");
const ids = new Map([...html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)]
  .map(([, tag, id]) => [id, new Element(tag)]));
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
const ui = {
  inspectSession, combineSessions, inspectorExamples, Blob, URL, Uint8Array, TextDecoder,
  document: {
    getElementById: get, createElement: tag => new Element(tag),
    querySelector: () => ({ value: html.match(/name="mode" value="(\w+)" checked/)[1] }),
  },
  window: { addEventListener() {} }, Option: class {},
  setTimeout: fn => fn(), clearTimeout() {},
};
runInNewContext(read("inspector.js"), ui, { filename: "inspector.js" });

const box = (i = 0) => get("sources").children[i];
const view = get("view"), status = get("status");
const mode = value => get("operation").onchange({ target: { value } });
const choose = (id, value) => { get(id).value = value; get(id).onchange(); };
function edit(...entries) {
  entries.forEach((value, i) => {
    const field = box(i).querySelector("textarea");
    field.value = value;
    field.oninput();
  });
}
async function checkDownload(name, header, length) {
  download = null;
  const button = view.querySelector(".primary");
  assert.ok(button, "No download for " + name + " · " + status.textContent);
  button.click();
  const [filename, blob] = download;
  assert.equal(filename, name);
  assert.equal(blob.type, "application/octet-stream");
  const data = new Uint8Array(await blob.arrayBuffer());
  assert.equal(data[0], header);
  if (length != null) assert.equal(data.length, length);
}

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
  ui.combineSessions = broken;
  edit(t, t);
  assert.equal(status.className, "error");
  assert.match(status.textContent, /Could not combine/);
  assert.ok(!view.querySelector(".primary"));
  ui.combineSessions = combineSessions;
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
  box().ondrop({ preventDefault() {}, dataTransfer: { files: [file] } });
  await setImmediate();
  assert.equal(box().querySelector("textarea").value, expected);
  assert.match(box().querySelector(".feedback").textContent, /InvalidHeader at byte 0/);
}
const picker = box().querySelector("input");
for (const payload of [Buffer.from(t, "hex"), t, "0x\n" + t]) {
  picker.files = [new File([payload], "packet")];
  picker.onchange();
  await setImmediate();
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
choose("policy", "abort");
const comparison = () => view.querySelector(".compare").textContent;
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
  assert.match(JSON.parse(inspectSession(bytes(input))).error, expected);
  for (const action of ["sequence", "abort"]) {
    assert.match(combine(input, "", action).error, expected);
    assert.match(combine("", input, action).error, expected);
  }
}
for (const action of ["sequence", "abort"]) {
  const result = combine(rows(0, 128, 16), rows(128, 128, 16), action).result;
  assert.equal(result.tables[0].rows.length, 256);
}
console.log("Inspector UI passed: downloads, files, recovery, rendering, merge decisions and limits.");
