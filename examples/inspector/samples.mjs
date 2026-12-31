import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

const seed = `
  CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT, priority INTEGER, cover BLOB);
  INSERT INTO notes VALUES (7, 'Draft', 1, x'00FF'), (12, 'Archive', 3, NULL);
  CREATE TABLE labels(label TEXT, id INTEGER, weight REAL, PRIMARY KEY (id, label));
  INSERT INTO labels VALUES ('travel', 7, 1.5), ('work', 7, 0.75);
  CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT, w BLOB);
  INSERT INTO t VALUES (1, 'A', x'007F');
`;

export function database() {
  const db = new DatabaseSync(":memory:");
  db.exec(seed);
  return db;
}

// A separate database per branch. Only sequential changes share a database.
function capture(db, sql, patch = false) {
  const session = db.createSession();
  try {
    db.exec(sql);
    const bytes = patch ? session.patchset() : session.changeset();
    return Buffer.from(bytes).toString("hex");
  } finally {
    session.close();
  }
}

function fromSeed(sql, patch) {
  const db = database();
  const bytes = capture(db, sql, patch);
  db.close();
  return bytes;
}

const title = "UPDATE notes SET title='Field guide' WHERE id=7";
const priority = "UPDATE notes SET priority=2 WHERE id=7";
const cover = "UPDATE notes SET cover=x'4C45' WHERE id=7";
const remove = "DELETE FROM notes WHERE id=7";
const update = "UPDATE t SET v='B' WHERE id=1";
const mixed = `
  UPDATE notes SET title='Field guide', priority=2 WHERE id=7;
  DELETE FROM notes WHERE id=12;
  INSERT INTO notes VALUES (18, 'Index', NULL, x'3F');
`;

function sequence(first, second) {
  const db = database();
  const pair = [capture(db, first), capture(db, second)];
  db.close();
  return pair;
}

const text = value => ["t", Buffer.from(value).toString("hex")];
const integer = value => ["i", String(value)];
const binary = n => Array(n).fill("BINARY");
const baseline = JSON.stringify([1, [
  ["6e6f746573", "01000000", binary(4), [], true, [
    [integer(7), text("Draft"), integer(1), ["b", "00FF"]],
    [integer(12), text("Archive"), integer(3), ["n"]],
  ]],
  ["6c6162656c73", "020100", binary(3), [], false, [
    [text("travel"), integer(7), ["r", "3ff8000000000000"]],
    [text("work"), integer(7), ["r", "3fe8000000000000"]],
  ]],
  ["74", "010000", binary(3), [], true, [[integer(1), text("A"), ["b", "007f"]]]],
]]);
const left = "UPDATE notes SET title='Field guide', priority=2 WHERE id=7; DELETE FROM notes WHERE id=12";
const right = "UPDATE notes SET title='Atlas', priority=4, cover=x'4c45' WHERE id=7; UPDATE notes SET title='Index' WHERE id=12";

export function aliasesDatabase() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE aliases(k TEXT COLLATE NOCASE PRIMARY KEY, v TEXT NOT NULL);" +
    "INSERT INTO aliases VALUES ('Guide', 'Draft')");
  return db;
}

// Two sessions make the replacement unambiguous. A single recording of a
// spelling change can contain an INSERT colliding with its own UPDATE.
function spelling(insert) {
  const db = aliasesDatabase();
  try {
    return capture(db, "DELETE FROM aliases") + capture(db, insert);
  } finally {
    db.close();
  }
}
const aliases = JSON.stringify([1, [
  ["616c6961736573", "0100", ["NOCASE", "BINARY"], [1], false,
    [[text("Guide"), text("Draft")]]],
]]);

export const samples = {
  inspect: [
    ["Notes · mixed operations", fromSeed(mixed)],
    ["Labels · composite key (P)", fromSeed(`
      UPDATE labels SET weight=2.5 WHERE label='travel';
      DELETE FROM labels WHERE label='work';
    `, true)],
    ["Single update · 27 bytes", fromSeed(update)],
    ["Single update · 22 bytes (P)", fromSeed(update, true)],
  ],
  sequence: [
    ["Two updates → one row", ...sequence(title, "UPDATE notes SET title='Atlas' WHERE id=7")],
    ["Insert + delete → no changes", ...sequence(
      "INSERT INTO notes VALUES (30, 'Temporary', NULL, NULL)",
      "DELETE FROM notes WHERE id=30",
    )],
  ],
  merge: [
    ["Same column · conflict", fromSeed(`${title}; ${priority}`),
      fromSeed(`UPDATE notes SET title='Atlas' WHERE id=7; ${cover}`)],
    ["Different columns · automatic", fromSeed(title), fromSeed(priority)],
    ["Update vs. delete", fromSeed(title), fromSeed(remove)],
    ["Same update · agreement", fromSeed(title), fromSeed(title)],
  ],
  workbench: [
    ["Choose by column & row", baseline, fromSeed(left), fromSeed(right)],
    ["Key spelling · NOCASE", aliases,
      spelling("INSERT INTO aliases VALUES ('GUIDE', 'Field guide')"),
      spelling("INSERT INTO aliases VALUES ('guide', 'Atlas')")],
    ["Choose by column & row (P)", baseline, fromSeed(left, true), fromSeed(right, true)],
    ["Different columns · automatic", baseline, fromSeed(title), fromSeed(priority)],
  ],
};

assert.equal(samples.inspect[2][1], "540301000074001700010000000000000001030141000003014200");
assert.equal(samples.inspect[3][1], "50030100007400170001000000000000000103014200");
