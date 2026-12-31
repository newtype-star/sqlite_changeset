/* Force the real streaming reader through the branch after allocation. */
#include <assert.h>
#include <stdio.h>

#define fread(ptr, size, count, file) ((size_t)0)
#define main reference_main
#include "sqlite_ref.c"
#undef main

int main(void) {
  unsigned budget = REQUEST_LIMIT;
  Field packet = {(Byte *)"old", 3};
  assert(read_packet(stdin, 128, &budget, &packet) == SQLITE_IOERR_READ);
  assert(packet.p == NULL && packet.n == 0 && budget == REQUEST_LIMIT);
  assert(read_packet(stdin, budget + 1, &budget, &packet) == SQLITE_TOOBIG);
  assert(packet.p == NULL && packet.n == 0 && budget == REQUEST_LIMIT);
  puts("Short-read cleanup passed");
  return 0;
}
