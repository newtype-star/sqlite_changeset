///|
/// cross.mjs embeds binary frames in this isolated package for one run.
/// No source or package is generated in the product module.
let inputs : @buffer.Buffer = @buffer.Buffer()

///|
fn main {
  guard !inputs.is_empty() else { abort("use node harness/oracle.mjs cross") }
  let data = inputs.to_bytes()
  let mut at = 0
  while at < data.length() {
    let len = @runner.length_at(data, at)
    at += 4
    let count = data[at].to_int()
    let payload = data[at + 1 + count:at + len]
    for i in 0..<count {
      let response = @runner.execute(data[at + 1 + i], payload)
      println(@base64.encode(response))
    }
    at += len
  }
}
