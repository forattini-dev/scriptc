// Effect's Hash: a RegExp hashes by its string form `/source/flags`.
function describe(self: unknown): string {
  if (self instanceof RegExp) {
    return self.toString();
  }
  return String(self);
}
console.log(describe(/a+b/gi), describe(new RegExp("x/y", "m")), describe(/[\]]\d/u), describe(42));
const empty = new RegExp("");
console.log(empty.toString(), /\n/.toString().length);
