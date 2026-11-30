'use strict'
// %TypedArray%.prototype methods on erased typed arrays of every width.
function exercise(view) {
  view.set([1, -2, 3], 1)
  const sub = view.subarray(1, 3)
  sub.fill(7, 1)
  return [view.join('|'), sub.length, view.indexOf(7), view.includes(1), view.at(-1), view.slice(2).join(',')].join(' ')
}
console.log(exercise(new Int16Array(5)))
console.log(exercise(new Float64Array(4)))
console.log(exercise(new Int8Array(new ArrayBuffer(6), 2)))
const bytes = new Uint8Array(8)
const words = new Int32Array(bytes.buffer)
words[1] = -1
console.log(Array.from(bytes).join(','), exercise(new Uint32Array(new ArrayBuffer(20), 4, 4)))
