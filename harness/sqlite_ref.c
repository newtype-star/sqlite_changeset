/*
 * Test-only Session reference, one process per suite. Each request and reply
 * is prefixed by a u32be length. Requests contain an opcode followed by
 * length-prefixed fields. The first u32 of a reply is the SQLite result code.
 * Each apply has its own in-memory database, even after a failed transaction.
 */
#include <sqlite3.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if SQLITE_VERSION_NUMBER != 3053004
#error "The session reference requires SQLite 3.53.4"
#endif

#define REQUEST_LIMIT (16u * 1024 * 1024)
#define RESPONSE_LIMIT (64u * 1024 * 1024)

typedef unsigned char Byte;
typedef struct { Byte *p; unsigned n; } Field;
typedef struct { Byte *p; unsigned n, cap; } Buffer;

static void require(int ok, const char *why) {
  if (!ok) {
    fprintf(stderr, "session reference: %s\n", why);
    exit(2);
  }
}

static void checked(int rc) {
  require(rc == SQLITE_OK, sqlite3_errstr(rc));
}

static unsigned u32(const Byte *p) {
  return (unsigned)p[0] << 24 | (unsigned)p[1] << 16 |
         (unsigned)p[2] << 8 | (unsigned)p[3];
}

static Field take(Field *input) {
  require(input->n >= 4, "missing field length");
  unsigned n = u32(input->p);
  require(n <= input->n - 4, "short request field");
  Field f = {input->p + 4, n};
  input->p += 4 + n;
  input->n -= 4 + n;
  return f;
}

static int read_packet(FILE *in, unsigned length, unsigned *budget, Field *field) {
  *field = (Field){0};
  if (length > *budget) return SQLITE_TOOBIG;
  Byte *p = malloc(length ? length : 1);
  if (!p) return SQLITE_NOMEM;
  if (fread(p, 1, length, in) != length || ferror(in)) {
    free(p);
    return SQLITE_IOERR_READ;
  }
  *field = (Field){p, length};
  *budget -= length;
  return SQLITE_OK;
}

static void append(Buffer *b, const void *data, unsigned n) {
  if (!n) return;
  require(data && n <= RESPONSE_LIMIT - b->n, "invalid or oversized reply");
  if (b->n + n > b->cap) {
    unsigned cap = b->cap ? b->cap : 128;
    while (cap < b->n + n) cap *= 2;
    Byte *p = realloc(b->p, cap);
    require(p != NULL, "allocation failure");
    b->p = p;
    b->cap = cap;
  }
  memcpy(b->p + b->n, data, n);
  b->n += n;
}

static void byte(Buffer *b, Byte v) { append(b, &v, 1); }

static void pack(Byte *p, unsigned v) {
  p[0] = v >> 24; p[1] = v >> 16; p[2] = v >> 8; p[3] = v;
}

static void word(Buffer *b, unsigned v) {
  Byte bytes[4];
  pack(bytes, v);
  append(b, bytes, 4);
}

static void name_field(Buffer *b, const char *name) {
  unsigned n = (unsigned)strlen(name);
  word(b, n);
  append(b, name, n);
}

/* A complete T INSERT image, including empty headers, is the cross-target
 * runner's lossless output format. Read storage classes before conversions.
 * This writer never parses the incoming Session packet or compares keys. */
static void length(Buffer *b, unsigned n) {
  Byte v[5];
  int i = 5;
  v[--i] = n & 127;
  while ((n >>= 7) != 0) v[--i] = 128 | (n & 127);
  append(b, v + i, 5 - i);
}

static void cell(Buffer *b, sqlite3_value *v) {
  int type = sqlite3_value_type(v);
  byte(b, type);
  if (type == SQLITE_INTEGER || type == SQLITE_FLOAT) {
    uint64_t bits;
    if (type == SQLITE_INTEGER) {
      bits = (uint64_t)sqlite3_value_int64(v);
    } else {
      double d = sqlite3_value_double(v);
      memcpy(&bits, &d, sizeof bits);
    }
    for (int i = 56; i >= 0; i -= 8) byte(b, bits >> i);
  } else if (type != SQLITE_NULL) {
    const void *bytes = type == SQLITE_TEXT
        ? sqlite3_value_text(v) : sqlite3_value_blob(v);
    int n = sqlite3_value_bytes(v);
    length(b, n);
    append(b, bytes, n);
  }
}

static void header(Buffer *b, const char *name, int n, const Byte *pk) {
  byte(b, 'T');
  length(b, n);
  append(b, pk, n);
  append(b, name, (unsigned)strlen(name) + 1);
}

static sqlite3_stmt *prepare(sqlite3 *db, const char *sql) {
  sqlite3_stmt *s = NULL;
  require(sql != NULL, "missing query");
  int rc = sqlite3_prepare_v2(db, sql, -1, &s, NULL);
  require(rc == SQLITE_OK, sqlite3_errmsg(db));
  return s;
}

static void finish(sqlite3_stmt *s, int rc) {
  checked(sqlite3_finalize(s));
  require(rc == SQLITE_DONE, "unfinished SELECT");
}

static void image(sqlite3 *db, Buffer *out) {
  unsigned mark = out->n;
  word(out, 0);
  sqlite3_stmt *tables = prepare(db, "SELECT name FROM sqlite_schema "
      "WHERE type='table' AND name NOT GLOB 'sqlite_*' ORDER BY name COLLATE NOCASE");
  int rc;
  while ((rc = sqlite3_step(tables)) == SQLITE_ROW) {
    const char *name = (const char *)sqlite3_column_text(tables, 0);
    sqlite3_stmt *cols = prepare(db,
        "SELECT cid,pk FROM pragma_table_xinfo(?1) ORDER BY cid");
    checked(sqlite3_bind_text(cols, 1, name, -1, SQLITE_STATIC));
    Buffer pk = {0};
    int order[256] = {0}, keys = 0, r;
    while ((r = sqlite3_step(cols)) == SQLITE_ROW) {
      int k = sqlite3_column_int(cols, 1);
      require(k >= 0 && k < 256, "unsupported primary key");
      byte(&pk, k);
      if (k) {
        order[k] = 1 + sqlite3_column_int(cols, 0);
        keys++;
      }
    }
    finish(cols, r);
    header(out, name, pk.n, pk.p);
    free(pk.p);
    sqlite3_str *sql = sqlite3_str_new(db);
    sqlite3_str_appendf(sql, "SELECT * FROM \"%w\" ORDER BY ", name);
    for (int i = 1; i <= keys; ++i)
      sqlite3_str_appendf(sql, "%s%d", i > 1 ? "," : "", order[i]);
    char *query = sqlite3_str_finish(sql);
    sqlite3_stmt *rows = prepare(db, query);
    sqlite3_free(query);
    while ((r = sqlite3_step(rows)) == SQLITE_ROW) {
      byte(out, SQLITE_INSERT);
      byte(out, 0);
      for (int i = 0; i < sqlite3_column_count(rows); ++i)
        cell(out, sqlite3_column_value(rows, i));
    }
    finish(rows, r);
  }
  finish(tables, rc);
  pack(out->p + mark, out->n - mark - 4);
}

static int dashless(void *ctx, int na, const void *a, int nb, const void *b) {
  (void)ctx;
  const Byte *x = a, *y = b;
  int i = 0, j = 0;
  for (;;) {
    while (i < na && x[i] == '-') ++i;
    while (j < nb && y[j] == '-') ++j;
    if (i == na || j == nb) return (i < na) - (j < nb);
    int d = x[i++] - y[j++];
    if (d) return d;
  }
}

typedef struct {
  Field filters, actions;
  Buffer trace;
} Replay;

static int next(Field *f, int fallback) {
  if (!f->n) return fallback;
  --f->n;
  return *f->p++;
}

static int filter(void *ctx, const char *name) {
  Replay *a = ctx;
  int selected = next(&a->filters, 1);
  byte(&a->trace, 'F');
  name_field(&a->trace, name);
  byte(&a->trace, selected);
  return selected;
}

/* Count actual writes without conflating a replacement INSERT's implicit
 * DELETE with a second logical operation. The JS driver checks this ordered
 * stream against the plan and the MoonBit callback trace. */
static void write_event(void *ctx, sqlite3 *db, int op, const char *schema,
                        const char *name, sqlite3_int64 a, sqlite3_int64 b) {
  (void)db; (void)schema; (void)a; (void)b;
  Buffer *trace = &((Replay *)ctx)->trace;
  byte(trace, 'W');
  name_field(trace, name);
  byte(trace, op);
}

static int conflict(void *ctx, int reason, sqlite3_changeset_iter *it) {
  Replay *a = ctx;
  const char *name;
  int n, op, indirect;
  checked(sqlite3changeset_op(it, &name, &n, &op, &indirect));
  int action = next(&a->actions, SQLITE_CHANGESET_ABORT);
  Buffer *trace = &a->trace;
  byte(trace, 'C');
  name_field(trace, name);
  byte(trace, op);
  byte(trace, indirect);
  byte(trace, reason);
  byte(trace, action);
  unsigned mark = trace->n;
  word(trace, 0);
  if (reason == SQLITE_CHANGESET_DATA || reason == SQLITE_CHANGESET_CONFLICT) {
    Byte *pk;
    checked(sqlite3changeset_pk(it, &pk, NULL));
    header(trace, name, n, pk);
    byte(trace, SQLITE_INSERT);
    byte(trace, 0);
    for (int i = 0; i < n; ++i) {
      sqlite3_value *v = NULL;
      checked(sqlite3changeset_conflict(it, i, &v));
      cell(trace, v);
    }
  }
  pack(trace->p + mark, trace->n - mark - 4);
  return action;
}

static void apply(Field fields, Buffer *out) {
  Field setup = take(&fields), packet = take(&fields);
  Replay a = {0};
  a.filters = take(&fields);
  a.actions = take(&fields);
  require(!fields.n, "trailing apply bytes");

  sqlite3 *db = NULL;
  checked(sqlite3_open(":memory:", &db));
  checked(sqlite3_create_collation(db, "DASHLESS", SQLITE_UTF8, NULL, dashless));
  char *sql = sqlite3_mprintf("%.*s", (int)setup.n, setup.p);
  require(sql != NULL, "no setup SQL");
  int rc = sqlite3_exec(db, sql, NULL, NULL, NULL);
  sqlite3_free(sql);
  require(rc == SQLITE_OK, sqlite3_errmsg(db));
  word(out, 0);
  image(db, out);
  sqlite3_preupdate_hook(db, write_event, &a);
  rc = sqlite3changeset_apply_v2(db, (int)packet.n, packet.p,
                                filter, conflict, &a, NULL, NULL, 0);
  sqlite3_preupdate_hook(db, NULL, NULL);
  require(sqlite3_get_autocommit(db), "unclosed apply savepoint");
  pack(out->p, rc);
  image(db, out);
  append(out, a.trace.p, a.trace.n);
  free(a.trace.p);
  checked(sqlite3_close(db));
}

static void algebra(int invert, Field fields, Buffer *out) {
  sqlite3_changegroup *group = NULL;
  int size = 0, rc = invert ? SQLITE_OK : sqlite3changegroup_new(&group);
  void *data = NULL;
  require(fields.n, "missing Session packet");
  while (fields.n && rc == SQLITE_OK) {
    Field p = take(&fields);
    if (invert) {
      require(!fields.n, "extra inverse input");
      rc = sqlite3changeset_invert(p.n, p.p, &size, &data);
    } else {
      rc = sqlite3changegroup_add(group, p.n, p.p);
    }
  }
  if (group) {
    if (rc == SQLITE_OK) rc = sqlite3changegroup_output(group, &size, &data);
    sqlite3changegroup_delete(group);
  }
  word(out, rc);
  if (rc == SQLITE_OK) append(out, data, size);
  sqlite3_free(data);
}

int main(void) {
  require(sqlite3_libversion_number() == SQLITE_VERSION_NUMBER &&
          strcmp(sqlite3_sourceid(), SQLITE_SOURCE_ID) == 0 &&
          sqlite3_compileoption_used("ENABLE_SESSION") &&
          sqlite3_compileoption_used("ENABLE_PREUPDATE_HOOK"),
          "unexpected SQLite build");
  for (;;) {
    Byte prefix[4];
    size_t n = fread(prefix, 1, sizeof prefix, stdin);
    if (!n && feof(stdin)) return 0;
    require(n == 4, "short request length");
    unsigned budget = REQUEST_LIMIT;
    Field body;
    checked(read_packet(stdin, u32(prefix), &budget, &body));
    require(body.n && body.p[0] <= 2, "unknown command");
    Field fields = {body.p + 1, body.n - 1};
    Buffer out = {0};
    if (body.p[0] == 2) apply(fields, &out);
    else algebra(body.p[0] == 0, fields, &out);
    free(body.p);
    pack(prefix, out.n);
    require(fwrite(prefix, 1, 4, stdout) == 4 &&
            fwrite(out.p, 1, out.n, stdout) == out.n && !fflush(stdout),
            "reply write failure");
    free(out.p);
  }
}
