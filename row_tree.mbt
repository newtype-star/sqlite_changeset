///|
/// Persistent weight-balanced tree. Store each row exactly once, with its
/// keys in place. There is no separately retained key or comparator per node.
priv enum RowTree[T] {
  Empty
  Node(T, Int32, RowTree[T], RowTree[T])
}

///|
fn[T] RowTree::size(self : RowTree[T]) -> Int32 {
  match self {
    Empty => 0
    Node(_, size, _, _) => size
  }
}

///|
/// The sorted image needs exactly one node per row and no rotations.
fn[T] RowTree::build(
  values : Array[T],
  order : Array[Int32],
  lo : Int32,
  hi : Int32,
) -> RowTree[T] {
  if lo == hi {
    return Empty
  }
  let mid = lo + (hi - lo) / 2
  Node(
    values[order[mid]],
    hi - lo,
    RowTree::build(values, order, lo, mid),
    RowTree::build(values, order, mid + 1, hi),
  )
}

///|
fn[T] RowTree::each(self : RowTree[T], f : (T) -> Unit raise?) -> Unit raise? {
  if self is Node(row, _, left, right) {
    left.each(f)
    f(row)
    right.each(f)
  }
}

///|
/// A cursor's focus is the next whole subtree. Ancestors on the stack
/// are awaiting their row and right child. This permits skipping shared
/// subtrees even when an insertion has rotated their parents.
priv struct RowWalk[T] {
  mut focus : RowTree[T]
  stack : Array[RowTree[T]]
}

///|
fn[T] RowTree::walk(self : RowTree[T]) -> RowWalk[T] {
  { focus: self, stack: [], }
}

///|
fn[T] RowWalk::descend(self : RowWalk[T]) -> Unit {
  if self.focus is Node(_, _, left, _) {
    self.stack.push(self.focus)
    self.focus = left
  }
}

///|
fn[T] RowWalk::advance(self : RowWalk[T]) -> Unit {
  if self.stack.pop() is Some(Node(_, _, _, right)) {
    self.focus = right
  }
}

///|
fn[T] RowWalk::align(self : RowWalk[T], other : RowWalk[T]) -> Unit {
  while self.focus is Node(_, _, _, _) || other.focus is Node(_, _, _, _) {
    if physical_equal(self.focus, other.focus) {
      self.focus = Empty
      other.focus = Empty
      break
    }
    let a = self.focus.size()
    let b = other.focus.size()
    if a >= b {
      self.descend()
    }
    if b >= a {
      other.descend()
    }
  }
}

///|
/// Equality only reads the stored values. It need not invoke custom user
/// code and does not depend on tree shape, allocation or construction order.
impl[T : Eq] Eq for RowTree[T] with fn equal(a, b) {
  if a.size() != b.size() {
    return false
  }
  let x = a.walk()
  let y = b.walk()
  while true {
    x.align(y)
    guard x.stack.last() is Some(Node(u, _, _, _)) else { break }
    guard y.stack.last() is Some(Node(v, _, _, _)) && u == v else {
      return false
    }
    x.advance()
    y.advance()
  }
  true
}

///|
fn[T] row_node(row : T, l : RowTree[T], r : RowTree[T]) -> RowTree[T] {
  Node(row, 1 + l.size() + r.size(), l, r)
}

///|
/// Rebalance after a single insertion or deletion. Weights count elements
/// (delta 3, ratio 2), with an explicit singleton exception. Multiplication
/// is widened because a tree can hold more than Int32::max_value / 3 rows.
fn[T] row_balance(x : T, l : RowTree[T], r : RowTree[T]) -> RowTree[T] {
  let a = l.size().to_int64()
  let b = r.size().to_int64()
  if a + b > 1L {
    if a > b * 3L && l is Node(y, _, ll, lr) {
      if lr.size().to_int64() >= 2L * ll.size().to_int64() &&
        lr is Node(z, _, m, n) {
        return row_node(z, row_node(y, ll, m), row_node(x, n, r))
      }
      return row_node(y, ll, row_node(x, lr, r))
    }
    if b > a * 3L && r is Node(y, _, rl, rr) {
      if rl.size().to_int64() >= 2L * rr.size().to_int64() &&
        rl is Node(z, _, m, n) {
        return row_node(z, row_node(x, l, m), row_node(y, n, rr))
      }
      return row_node(y, row_node(x, l, rl), rr)
    }
  }
  row_node(x, l, r)
}

///|
fn[T] pop_first(x : T, l : RowTree[T], r : RowTree[T]) -> (T, RowTree[T]) {
  guard l is Node(y, _, a, b) else { return (x, r) }
  let (minimum, rest) = pop_first(y, a, b)
  (minimum, row_balance(x, rest, r))
}

///|
fn[T] RowTree::edge(self : RowTree[T], maximum : Bool) -> T? {
  let mut cursor = self
  while cursor is Node(x, _, l, r) {
    cursor = if maximum { r } else { l }
    if cursor is Empty {
      return Some(x)
    }
  }
  None
}

///|
/// One descent finds the old value and supplies it to the edit. Commit by
/// copying only the search path. A matching key takes the entire new row,
/// including the key's storage representation.
fn[T] RowTree::edit(
  self : RowTree[T],
  compare : (T) -> Int32 raise?,
  update : (T?) -> T? raise?,
  ambiguous? : (T, T) -> Unit raise?,
) -> RowTree[T] raise? {
  guard self is Node(x, _, l, r) else {
    return match update(None) {
      None => Empty
      Some(y) => Node(y, 1, Empty, Empty)
    }
  }
  let d = compare(x)
  if d < 0 {
    let next = l.edit(compare, update, ambiguous?)
    if physical_equal(l, next) {
      return self
    }
    return row_balance(x, next, r)
  }
  if d > 0 {
    let next = r.edit(compare, update, ambiguous?)
    if physical_equal(r, next) {
      return self
    }
    return row_balance(x, l, next)
  }
  // With a user comparison, an incoming alias must match only this key.
  // Any boundary outside these children was compared during the descent.
  if ambiguous is Some(reject) {
    if l.edge(true) is Some(prev) && compare(prev) <= 0 {
      reject(prev, x)
    }
    if r.edge(false) is Some(next) && compare(next) >= 0 {
      reject(x, next)
    }
  }
  match update(Some(x)) {
    Some(y) => if physical_equal(x, y) { self } else { row_node(y, l, r) }
    None => {
      if l is Empty {
        return r
      }
      guard r is Node(y, _, a, b) else { return l }
      let (first, rest) = pop_first(y, a, b)
      row_balance(first, l, rest)
    }
  }
}
