///|
test "persistent weight balance survives ascending, descending and shuffled edits" {
  fn verify(t : RowTree[Int32], lo : Int32, hi : Int32) -> Int32 raise {
    guard t is Node(x, count, l, r) else { return 0 }
    assert_true(lo < x && x < hi)
    let a = verify(l, lo, x)
    let b = verify(r, x, hi)
    assert_eq(a + b + 1, count)
    assert_true(a + b <= 1 || (a <= 3 * b && b <= 3 * a))
    count
  }
  for stride in [1, 1020, 443] {
    let mut tree : RowTree[Int32] = Empty
    for i in 0..<1021 {
      let key = i * stride % 1021
      tree = tree.edit(x => key.compare(x), _ => Some(key))
      if i % 37 == 0 {
        assert_eq(verify(tree, -1, 1021), i + 1)
      }
    }
    let original = tree
    for i in 0..<1021 {
      let key = i * 239 % 1021
      tree = tree.edit(x => key.compare(x), _ => None)
      if i % 29 == 0 {
        assert_eq(verify(tree, -1, 1021), 1020 - i)
      }
    }
    assert_eq(tree.size(), 0)
    assert_eq(verify(original, -1, 1021), 1021)
    let seq = Array::makei(1021, i => i)
    assert_true(original == RowTree::build(seq, seq, 0, seq.length()))
    let absent = original.edit(x => (-1).compare(x), y => y)
    assert_true(absent == original)
    let retained = original.edit(x => (1020).compare(x), y => y)
    assert_true(retained == original)
  }
}
