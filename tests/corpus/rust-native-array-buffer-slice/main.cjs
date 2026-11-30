'use strict'
// ArrayBuffer.prototype.slice copies, Buffer.from(arrayBuffer) shares memory,
// and Object.prototype.toString tags ArrayBuffers (buffer-from's paths).
const ab = new Uint8Array([9, 8, 7, 6]).buffer
console.log(Object.prototype.toString.call(ab), ab.byteLength, Buffer.from(ab).toString('hex'))
const s = ab.slice(1, 3)
console.log(Object.prototype.toString.call(s), s.byteLength)
console.log(Buffer.from(s).toString('hex'))
const shared = new Uint8Array([1, 2, 3])
const view = Buffer.from(shared.buffer)
view[0] = 99
console.log(shared[0], Buffer.isBuffer(view), view.length)
const all = new Uint8Array([0, 1, 2, 3, 4, 5]).buffer
const hex = (buffer) => Buffer.from(buffer).toString('hex')
console.log(hex(all.slice(-2)), hex(all.slice(1, -1)), hex(all.slice(4, 2)), hex(all.slice(10)), all.slice().byteLength)
const copy = all.slice(0, 2)
new Uint8Array(copy)[0] = 77
console.log(new Uint8Array(all)[0], new Uint8Array(copy)[0])
