import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { aliasesDatabase, database, samples } from "./samples.mjs";

const output = execFileSync("moon", [
  "build", ".", "--target", "js", "--release", "--deny-warn", "--frozen", "--output-json",
], { cwd: import.meta.dirname, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
const { path } = output.trim().split("\n").map(line => JSON.parse(line))
  .find(item => item.$message_type === "artifact" && item.package === "newtype-star/inspector");
await import(pathToFileURL(path));

const bytes = hex => new Uint8Array(Buffer.from(hex, "hex"));
const inspect = hex => JSON.parse(globalThis.inspectSession(bytes(hex)));
const combine = ([, a, b], mode) => JSON.parse(globalThis.combineSessions(bytes(a), bytes(b), mode));

function apply(response) {
  assert.equal(response.result.format, "changeset");
  const db = database();
  assert.equal(db.applyChangeset(bytes(response.result.hex)), true);
  const row = db.prepare("SELECT title, priority, hex(cover) FROM notes WHERE id=7").get();
  db.close();
  return Object.values(row);
}

// Exercise the same JS exports as the offline page before replacing its engine.
for (const [mode, list] of Object.entries(samples)) {
  for (const [, ...inputs] of list) {
    if (mode === "workbench") inputs.shift();
    for (const hex of inputs) assert.equal(inspect(hex).bytes, hex.length / 2);
  }
}
const update = inspect(samples.inspect[2][1]);
assert.equal(update.patch, samples.inspect[3][1]);
assert.equal(update.dropped, 1);
const labels = inspect(samples.inspect[1][1]);
assert.equal(labels.patch, null);
assert.deepEqual(labels.tables[0].pk, [2, 1, 0]);
assert.deepEqual(labels.tables[0].rows.find(row => row.op === "DELETE").before, ['"work"', "7", null]);
assert.match(inspect("54").error, /UnexpectedEof/);
const patch = samples.inspect[3][1];
for (const mode of ["sequence", "abort"]) {
  for (const [a, b] of [["", patch], [patch, ""]]) {
    const result = combine(["", a, b], mode).result;
    assert.equal(result.hex, patch);
    assert.equal(result.format, "patchset");
  }
  assert.equal(combine(["", "", ""], mode).result.format, "changeset");
}
assert.deepEqual(apply(combine(samples.sequence[0], "sequence")), ["Atlas", 1, "00FF"]);
assert.equal(combine(samples.sequence[1], "sequence").result.hex, "");
const blocked = combine(samples.merge[0], "abort");
assert.equal(blocked.conflicts[0].kind, "UpdateUpdateColumn");
assert.equal(blocked.conflicts[0].column, 1);
assert.ok(blocked.result.error);
assert.deepEqual(apply(combine(samples.merge[0], "local")), ["Field guide", 2, "4C45"]);
assert.deepEqual(apply(combine(samples.merge[0], "remote")), ["Atlas", 2, "4C45"]);
assert.deepEqual(apply(combine(samples.merge[1], "abort")), ["Field guide", 2, "00FF"]);

for (const [i, [, base, left, right]] of samples.workbench.entries()) {
  const pending = JSON.parse(globalThis.openWorkbench(i, base, bytes(left), bytes(right), "auto"));
  assert.equal(pending.error, undefined);
  assert.equal(pending.pending, [3, 2, 3, 0][i]);
  const actions = pending.conflicts.map(({ key }, index) => [key, ["local", "remote", "base"][index]]);
  const result = JSON.parse(globalThis.resolveWorkbench(i, JSON.stringify(actions)));
  assert.equal(result.pending, 0, result.error);
  assert.equal(result.changeset === null, i === 2);
  for (const hex of [result.changeset, result.patchset]) {
    if (hex === null) continue;
    const db = i === 1 ? aliasesDatabase() : database();
    try {
      assert.equal(db.applyChangeset(bytes(hex)), true);
      if (i === 1) {
        const row = db.prepare("SELECT k, v FROM aliases").get();
        assert.deepEqual(Object.values(row), ["GUIDE", "Atlas"]);
      } else {
        const rows = db.prepare("SELECT id,title,priority,hex(cover) FROM notes ORDER BY id").all();
        assert.deepEqual(rows.map(Object.values), [
          [7, "Field guide", i === 3 ? 2 : 4, i === 3 ? "00FF" : "4C45"],
          [12, "Archive", 3, ""],
        ]);
      }
    } finally {
      db.close();
    }
  }
}
globalThis.forgetWorkbench();

const data = JSON.stringify({ sqlite: process.versions.sqlite, samples });
writeFileSync(new URL("engine.js", import.meta.url),
  readFileSync(path, "utf8") + `\nglobalThis.inspectorExamples = ${data};\n`);
console.log(`Inspector ready (SQLite ${process.versions.sqlite}). Open examples/inspector/index.html.`);
