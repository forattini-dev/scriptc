'use strict'
// undici's request writer: `Buffer.byteLength(chunk)` with Buffer chunks,
// plus typed array and ArrayBuffer arguments.
/** @param {Buffer} chunk */
function write(chunk) {
  const len = Buffer.byteLength(chunk)
  return len ? `wrote ${len}` : 'empty'
}
console.log(write(Buffer.from('héllo')), write(Buffer.alloc(0)), write(Buffer.from('abc').subarray(1)))
console.log(Buffer.byteLength(new Uint8Array(4)), Buffer.byteLength(new Uint16Array(3)), Buffer.byteLength(new ArrayBuffer(8)), Buffer.byteLength('héllo'))
// ws's Sender.close: `data` is a string or a Buffer.
function closeFrameLength (data) {
  if (data === undefined || !data.length) return 2
  return 2 + Buffer.byteLength(data)
}
console.log(closeFrameLength('bye'), closeFrameLength(Buffer.from('ça')), closeFrameLength(undefined), closeFrameLength(''))
try { Buffer.byteLength(JSON.parse('{"length":1}')) } catch (error) { console.log(error.code) }
