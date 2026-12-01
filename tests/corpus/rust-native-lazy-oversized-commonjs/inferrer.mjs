// Like raffel's typescript-output-inference.ts: an ES module that statically
// imports the large CommonJS dependency.
import big from './big.cjs';
export function describe() {
  return big.describe() + ' (' + big.answer + ')';
}
