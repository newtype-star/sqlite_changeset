/* Exercise read_packet after allocation without a race on the input file. */
#include <assert.h>
#include <stdio.h>

#define fread(ptr, size, count, file) ((size_t)0)
#define main reference_main
#include "sqlite_ref.c"
#undef main

int main(int argc, char **argv) {
  assert(argc == 2);
  const int limit = 16 * 1024 * 1024;
  int budget = limit, size = -1;
  void *data = NULL;
  assert(read_packet(argv[1], &budget, &size, &data) == SQLITE_IOERR_READ);
  assert(data == NULL && size == 0 && budget == limit);
  puts("Short-read cleanup passed");
  return 0;
}
