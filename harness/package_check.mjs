// Exercise the real Mooncakes archive without a registry or a checkout dependency.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values: { native } } = parseArgs({ options: { native: { type: 'boolean' } } });
const root = resolve(import.meta.dirname, '..');
const manifest = readFileSync(join(root, 'moon.mod'), 'utf8');
const version = manifest.match(/^version\s*=\s*"([0-9]+\.[0-9]+\.[0-9]+)"/m)?.[1];
assert(version, 'Expected a release version in moon.mod');

// Python's zipfile checks CRCs. Accept only regular files, using known local
// names for destinations. Compare bytes before compiling any extracted source.
const unpack = String.raw`
from pathlib import Path
import re, stat, sys, zipfile

archive, destination = map(Path, sys.argv[1:])
expected = {
    "moon.mod", "moon.pkg", "pkg.generated.mbti", "LICENSE", "CHANGELOG.md",
    "README.md", "README.mbt.md", "docs/compatibility.md", "docs/sources.md",
}
if Path("docs/benchmarks.md").exists():
    expected.add("docs/benchmarks.md")
sources = {p.name for p in Path(".").glob("*.mbt")
           if re.fullmatch(r"[a-z][a-z0-9_]*\.mbt", p.name)}
if not any(name.endswith(("_test.mbt", "_wbtest.mbt")) for name in sources):
    sys.exit("Missing library tests")
expected.update(sources)
with zipfile.ZipFile(archive) as z:
    entries = z.infolist()
    names = {entry.orig_filename for entry in entries}
    if len(entries) != len(names):
        sys.exit("Duplicate archive member")
    if names != expected:
        sys.exit(f"Unexpected: {sorted(names-expected)}\nMissing: {sorted(expected-names)}")
    destination.mkdir()
    (destination / "docs").mkdir()
    for name in sorted(expected):
        entry = z.getinfo(name)
        local = Path(name)
        if not stat.S_ISREG(entry.external_attr >> 16) or not stat.S_ISREG(local.lstat().st_mode):
            sys.exit(f"Not a regular file: {name}")
        if entry.file_size != local.stat().st_size or (data := z.read(entry)) != local.read_bytes():
            sys.exit(f"Archive differs from source: {name}")
        with (destination / name).open("xb") as out:
            out.write(data)
    print(f"Verified {len(entries)} files in {archive.name}")
`;

// SQLite 3.53.4 changed t(id=1).v from A to B without touching column w.
const consumer = String.raw`
///|
fn verify() -> Unit raise {
  let bytes = b"\x54\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01A\x00\x00\x03\x01B\x00"
  let inverse = b"\x54\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01B\x00\x00\x03\x01A\x00"
  let patch = b"\x50\x03\x01\x00\x00t\x00\x17\x00\x01\x00\x00\x00\x00\x00\x00\x00\x01\x03\x01B\x00"
  let lhs = @cs.decode(bytes)
  assert_eq(lhs.encode(), bytes)
  assert_eq(lhs.invert().encode(), inverse)
  assert_eq(lhs.to_patchset().encode(), patch)
  let cost = @cs.summarize(bytes)
  assert_eq(cost.wire_bytes, bytes.length())
  assert_eq(cost.patch_bytes, patch.length())
  let table = @cs.Table::new("ab", column_count=3, pk_order=[2, 0])
  let header = @cs.Batch::new(Changeset, [table]).summarize().tables[0]
  assert_eq(header.name_utf8(), Some("ab"))
  assert_eq(header.name_lossy(), table.name_lossy())
  assert_eq(header.pk_columns, [0, 2])
  assert_eq(header.pk_order(), [2, 0])
  assert_true(header.is_pk(2))
  assert_false(header.is_pk(1))
  let group = @cs.Changegroup::new()
  group.add_batch(lhs)
  let combined = group.output()
  assert_eq(combined.encode(), bytes)
  let merged = @cs.merge_three_way(combined, lhs, policy=AbortOnConflict)
  assert_eq(merged.batch.encode(), bytes)
}

///|
test "consume the distributed library" {
  verify()
}

///|
fn main {
  verify() catch {
    err => abort(err.to_string())
  }
  println("consumer OK")
}
`;

const build = process.env.RUNNER_TEMP || join(root, '_build');
mkdirSync(build, { recursive: true });
assert(lstatSync(build).isDirectory());
const scratch = mkdtempSync(join(build, 'pc-'));
assert.equal(dirname(realpathSync(scratch)), realpathSync(build));
try {
  // A fresh target directory prevents a stale archive from passing the test.
  execFileSync('moon', ['package', '--frozen', '--list', '--target-dir', scratch],
    { cwd: root, stdio: 'inherit' });
  const zip = join(scratch, 'publish', `newtype-star-sqlite_changeset-${version}.zip`);
  const python = process.platform === 'win32' ? 'python' : 'python3';
  execFileSync(python, ['-I', '-B', '-c', unpack, zip, join(scratch, 'lib')],
    { cwd: root, stdio: 'inherit' });

  // RC3 resolves a versioned import locally through a workspace. Both members
  // live in this empty sandbox, and every build runs with dependency sync off.
  const library = join(scratch, 'lib');
  for (const command of ['check', 'test']) {
    execFileSync('moon', [command, '.', '--target', 'wasm', '--frozen', '--deny-warn'],
      { cwd: library, stdio: 'inherit' });
  }
  const client = join(scratch, 'client');
  mkdirSync(client);
  writeFileSync(join(scratch, 'moon.work'), 'members = ["./lib", "./client"]\n');
  writeFileSync(join(client, 'moon.mod'), `name = "example/consumer"
version = "0.1.0"
import { "newtype-star/sqlite_changeset@${version}", }
`);
  writeFileSync(join(client, 'moon.pkg'), `import { "newtype-star/sqlite_changeset" @cs, }
pkgtype(kind: "executable")
`);
  writeFileSync(join(client, 'main.mbt'), consumer);

  for (const target of ['wasm', 'wasm-gc', 'js', 'native']) {
    const flags = ['.', '--target', target, '--frozen', '--release', '--deny-warn'];
    const checkOnly = target === 'native' && !native;
    console.log(`Consumer on ${target} (${checkOnly ? 'check only' : 'check/build/test/run'})`);
    execFileSync('moon', ['check', ...flags], { cwd: client, stdio: 'inherit' });
    if (checkOnly) continue;
    for (const command of ['build', 'test']) {
      execFileSync('moon', [command, ...flags], { cwd: client, stdio: 'inherit' });
    }
    const output = execFileSync('moon', ['run', ...flags],
      { cwd: client, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    assert.equal(output.trim(), 'consumer OK');
    console.log(target + ': ' + output.trim());
  }
} finally {
  rmSync(scratch, { recursive: true, force: true, maxRetries: 3 });
}
