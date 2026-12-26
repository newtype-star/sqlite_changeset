/* Test-only SQLite oracle: one raw file per session, raw result on stdout. */
#include <sqlite3.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if SQLITE_VERSION_NUMBER != 3053004
#error "The session reference requires SQLite 3.53.4"
#endif

static int read_packet(const char *path, int *budget, int *size, void **data) {
  *data = NULL;
  *size = 0;
  FILE *in = fopen(path, "rb");
  if (!in) return SQLITE_CANTOPEN;
  int rc = SQLITE_IOERR_READ;
  long n;
  if (fseek(in, 0, SEEK_END) || (n = ftell(in)) < 0 || fseek(in, 0, SEEK_SET))
    goto done;
  if (n > *budget) {
    rc = SQLITE_TOOBIG;
    goto done;
  }
  *data = malloc(n ? (size_t)n : 1);
  if (!*data) {
    rc = SQLITE_NOMEM;
    goto done;
  }
  if (fread(*data, 1, (size_t)n, in) != (size_t)n ||
      fgetc(in) != EOF || ferror(in))
    goto done;
  rc = SQLITE_OK;
done:
  if (fclose(in) && rc == SQLITE_OK) rc = SQLITE_IOERR_CLOSE;
  if (rc == SQLITE_OK) {
    *size = (int)n;
    *budget -= *size;
  } else {
    free(*data);
    *data = NULL;
  }
  return rc;
}

int main(int argc, char **argv) {
  int invert = argc == 3 && strcmp(argv[1], "invert") == 0;
  if (!invert && (argc < 3 || strcmp(argv[1], "group") != 0)) {
    fputs("usage: sqlite_ref invert FILE | group FILE...\n", stderr);
    return 2;
  }

  sqlite3_changegroup *group = NULL;
  int budget = 16 * 1024 * 1024;
  int nout = 0;
  void *out = NULL;
  int rc = invert ? SQLITE_OK : sqlite3changegroup_new(&group);
  for (int i = 2; rc == SQLITE_OK && i < argc; i++) {
    void *data = NULL;
    int size = 0;
    rc = read_packet(argv[i], &budget, &size, &data);
    if (rc == SQLITE_OK) {
      rc = invert ? sqlite3changeset_invert(size, data, &nout, &out)
                  : sqlite3changegroup_add(group, size, data);
    }
    free(data);
  }
  if (group) {
    if (rc == SQLITE_OK) rc = sqlite3changegroup_output(group, &nout, &out);
    sqlite3changegroup_delete(group);
  }
  if (rc == SQLITE_OK && (nout < 0 || (nout && !out))) rc = SQLITE_INTERNAL;
  if (rc == SQLITE_OK && nout &&
      (fwrite(out, 1, (size_t)nout, stdout) != (size_t)nout || fflush(stdout)))
    rc = SQLITE_IOERR_WRITE;
  sqlite3_free(out);
  if (rc != SQLITE_OK) {
    fprintf(stderr, "%s failed with SQLite %d (%s)\n", argv[1], rc, sqlite3_errstr(rc));
    return 1;
  }
  return 0;
}
