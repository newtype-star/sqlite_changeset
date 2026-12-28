///|
/// Use logical lengths here so the cross-target test does not need to
/// allocate multi-gigabyte images. Both inputs can fit in Int32 while
/// their disjoint edits display more than Int32::max_value bytes.
test "a pending allowance keeps a wide total, saturating only diagnostics" {
  let max = 2147483647L
  let base : StateQuota = {
    max_rows: 6000L,
    max_cells: 12000L,
    max_bytes: max,
  }
  let view = base.including(3000L, 6000L, max + 1024L)
  view.check(6000L, 12000L, max + 1024L)
  let result = Ok(view.check(1L, 2L, max + 1025L)) catch { e => Err(e) }
  guard result is Err(Invalid(err)) else { fail("wide ceiling exceeded") }
  assert_eq(err.code(), LimitExceeded(TotalBytes, 2147483647, 2147483647))
  assert_eq(base.max_bytes, max)
}
