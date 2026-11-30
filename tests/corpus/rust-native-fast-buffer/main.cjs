'use strict'
// ssh2's protocol/utils.js: Buffer's species constructor (Node's internal
// FastBuffer) builds zero-copy Buffer views, and the %TypedArray% fill method
// is borrowed and called on Buffers.
const FastBuffer = Buffer[Symbol.species]
const TypedArrayFill = Object.getPrototypeOf(Uint8Array.prototype).fill

function bufferSlice(buf, start, end) {
  if (end === undefined) end = buf.length
  return new FastBuffer(buf.buffer, buf.byteOffset + start, end - start)
}
function bufferFill(buf, value, start, end) {
  return TypedArrayFill.call(buf, value, start, end)
}

console.log(typeof FastBuffer, FastBuffer.name, FastBuffer === Buffer, typeof TypedArrayFill)
const base = Buffer.from('hello world')
const view = bufferSlice(base, 6)
console.log(Buffer.isBuffer(view), view.length, view.toString())
view[0] = 0x57
console.log(base.toString())
const filled = bufferFill(Buffer.alloc(6), 0x61, 1, 4)
console.log(filled.toString('hex'), Buffer.isBuffer(filled))
const fresh = new FastBuffer(3)
console.log(Buffer.isBuffer(fresh), fresh.length, fresh.toString('hex'))
