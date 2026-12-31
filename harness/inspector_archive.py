"""Build or verify the self-contained inspector, without a package manager."""
import argparse
import hashlib
import os
from pathlib import Path
import stat
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--check", action="store_true", help="verify an existing archive")
    parser.add_argument("--unpack", type=Path, help="new directory for the verified files")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    app = root / "examples" / "inspector"
    core = Path(os.environ.get("MOON_HOME") or (Path.home() / ".moon")) / "lib" / "core"
    paths = {name: app / name for name in (
        "index.html", "inspector.css", "inspector.js", "engine.js", "README.md"
    )}
    paths.update({"LICENSE": root / "LICENSE", "CORE-LICENSE": core / "LICENSE",
                  "CORE-NOTICE": core / "NOTICE"})
    files = {}
    for name, path in sorted(paths.items()):
        if not stat.S_ISREG(path.lstat().st_mode) or not path.stat().st_size:
            raise ValueError(f"missing file or unexpected link: {name}")
        files[name] = path.read_bytes()
    if not args.check:
        with ZipFile(args.archive, "x") as archive:
            for name, data in files.items():
                entry = ZipInfo(name)  # fixed timestamp and Unix regular-file mode
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(args.archive) as archive:
        if sorted(entry.orig_filename for entry in archive.infolist()) != sorted(files):
            raise ValueError("missing, extra or duplicate archive members")
        for name, data in files.items():
            entry = archive.getinfo(name)
            if (not stat.S_ISREG(entry.external_attr >> 16) or
                    entry.file_size != len(data) or archive.read(entry) != data):
                raise ValueError(f"archive mismatch: {name}")
        if args.unpack:
            args.unpack.mkdir()
            for name in files:
                with (args.unpack / name).open("xb") as target:
                    target.write(archive.read(name))
    print(f"Inspector OK: {len(files)} members, SHA-256 {hashlib.sha256(args.archive.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
