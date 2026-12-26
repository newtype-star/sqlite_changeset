# Reference versions and licensing

This package is an independent MoonBit implementation of the SQLite Session wire format. Its source, tests and documentation are under [Apache License 2.0](../LICENSE). The SQLite amalgamation, Node.js and Python are verification tools. None is bundled in the Mooncakes package.

## SQLite 3.53.4

- [Release notes, 2026-07-24](https://www.sqlite.org/releaselog/3_53_4.html) and [public domain dedication](https://www.sqlite.org/copyright.html). Source identifier observed through `sqlite_source_id()` was `2026-07-24 19:02:57 bf7c7f30031888f4e796e429ab3978879485813aaca6f641c7b33e4e09459bcc`.
- [Session extension](https://www.sqlite.org/sessionintro.html), [apply](https://www.sqlite.org/session/sqlite3changeset_apply.html), [invert](https://www.sqlite.org/session/sqlite3changeset_invert.html) and [changegroup add](https://www.sqlite.org/session/sqlite3changegroup_add.html) define the producer, consumer and composition operations.
- The [versioned session implementation](https://github.com/sqlite/sqlite/blob/version-3.53.4/ext/session/sqlite3session.c) was consulted for table headers, operation slots, compact deletes, primary-key ordinals, indirect flags and combination rules. [SQLite varint utilities](https://github.com/sqlite/sqlite/blob/version-3.53.4/src/util.c) informed the length reader. The library imposes its own resource limits, stricter conflict handling and stored-key replacement rules. See [compatibility](compatibility.md).
- The test-only C adapter links the [official amalgamation](https://www.sqlite.org/2026/sqlite-amalgamation-3530400.zip) compiled with `SQLITE_ENABLE_SESSION` and `SQLITE_ENABLE_PREUPDATE_HOOK`. The workflow checks the ZIP SHA-256 against `1e71ddf93849c6a6ecf58b827c0692073d2dd7ee40196158068f7b29f422e87d`. The [driver](https://github.com/newtype-star/sqlite_changeset/blob/main/harness/native_ref.mjs) checks the source and header separately using SHA3-256.

## Node.js 24.22.1 and Python 3.14.10

- [Node.js v24.22.1](https://nodejs.org/en/blog/release/v24.22.1) provides [node:sqlite](https://nodejs.org/download/release/v24.22.1/docs/api/sqlite.html). Node's own code uses the MIT license. Bundled components have their own [notices](https://github.com/nodejs/node/blob/v24.22.1/LICENSE). The Node oracle records synthetic SQL transactions, reads exact column types, applies packets and checks inverse replay. The inspector examples are produced from [local SQL fixtures](https://github.com/newtype-star/sqlite_changeset/blob/main/examples/inspector/samples.mjs).
- [CPython 3.14.10](https://www.python.org/downloads/release/python-31410/) was the Windows reference interpreter. The [PSF license and bundled notices](https://github.com/python/cpython/blob/v3.14.10/LICENSE) apply to Python. Only standard-library features are used to inspect the package ZIP and compare it with local sources. Linux runs this step with `python3`.

## MoonBit

The measured toolchain was `moon 0.1.20261218`, `moonc v1.0.0-rc3+59b6157b9` and `moonrun 0.1.20261218`. The [workflow](https://github.com/newtype-star/sqlite_changeset/blob/main/.github/workflows/ci.yml) pins the official SDK and core archives by release and SHA-256. [MoonBit core](https://github.com/moonbitlang/core) supplies buffers, text conversion, containers and test support under its [license](https://github.com/moonbitlang/core/blob/main/LICENSE). The package has no third-party Mooncakes dependencies. The verification runner and offline inspector use a local [workspace](https://docs.moonbitlang.com/en/latest/toolchain/moon/workspace.html) to consume the root module.
