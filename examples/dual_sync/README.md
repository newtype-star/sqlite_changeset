# Two offline SQLite replicas

Run from the repository root with MoonBit 1.0 RC3 on `PATH` and a Node build
whose `node:sqlite` provides `createSession` and `applyChangeset` with SQLite
Session and preupdate support. CI uses Node v24.22.1 with SQLite 3.53.4.

```sh
node examples/dual_sync/run.mjs
```

The command builds one local ESM engine with `--frozen`, opens two temporary
database files, records changesets and patchsets, and prints a report for
each format followed by `dual sync OK`. There are no npm dependencies.
All files and connections belong to this run.

## What gets merged

[The SQL fixture](fixtures.mjs) creates a common baseline B. Each file records
its edits independently with a SQLite Session. [The MoonBit planner](sync.mbt)
checks the two replays against full reads of the local (L) and remote (R)
files, then calls `B.reconcile` with four decisions.

| Row or field | Baseline | Local | Remote | Choice |
| --- | --- | --- | --- | --- |
| Note 7, title | Draft | Field guide | Atlas | Local |
| Note 7, cover | `00FF` | `1111` | `4C45` | Remote |
| Label rating, weight | 2.0 | 3.0 | 4.0 | KeepBase |
| New label for note 7 | absent | work, 3.5 | WORK, 7.5 | Remote |

The final note combines **Field guide**, priority **2** (only the local
branch changed it) and cover **4C45**. The example also replays both
schema-free global preference policies on the notes table and checks that
neither yields this combination. The labels table uses `WITHOUT ROWID`,
a composite primary key declared in reverse physical order and a `NOCASE`
label. The two inserts collide on one logical key. To retain the winning
spelling, the local correction deletes `work` and inserts `WORK`.

## Which packet goes where

Only a fully resolved preview M can produce a plan. The planner encodes,
decodes and verifies three packets in memory, then [the driver](run.mjs)
checks them against SQLite. An independent SQL fixture defines the expected
rows without consulting the planner.

| Starting state | Packet | Destination |
| --- | --- | --- |
| B | `result.from_base` | A fresh copy of the common baseline |
| L | `diff_tables(L, M)` | Local database |
| R | `diff_tables(R, M)` | Remote database |

A patchset omits old non-key values, so it cannot prove its origin. This
example records both branches itself. It applies patchsets only to separately
copied files after checking their exact starting state.

## Failure and retry

[The database adapter](database.mjs) acquires `BEGIN IMMEDIATE` before
reading the current state. It aborts on every SQLite conflict and verifies
the complete target before commit. Each successful file is reopened for
`integrity_check` and another typed comparison. Each file commits separately.

The example holds a read lock on the remote file after the local commit.
The remote writer reaches M but receives `SQLITE_BUSY` at commit and rolls
back to R. Retrying the same plan skips the completed local file and updates
the remote file. A separate writer changing only `-0.0` to `+0.0` invalidates
a stale plan. Other checks cover a misdirected baseline packet, a thrown
conflict callback and a successful apply with the wrong final state.
When the recorded starting state already equals M, the driver still sends
the zero-byte packet through `applyChangeset`.

The transport uses tagged cells and the application's known DDL.
`table_xinfo` supplies key positions and explicit `NOT NULL` flags, and
`index_xinfo` checks the composite key's collations. Non-indexed column
collations must come from the application. Integers use BigInt decimal
strings, REALs use DataView bit patterns, and TEXT/BLOB use raw hex. The
fixture includes `9007199254740993`, invalid UTF-8, embedded NUL, SQL NULL,
an empty blob and negative zero. The driver assumes this fixed schema and
quiescent files when taking test copies.
