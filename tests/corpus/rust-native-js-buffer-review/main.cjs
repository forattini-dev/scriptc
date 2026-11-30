'use strict'
// ssh2's generateKEXVal: a digest truncated by re-viewing its storage
// through `.buffer` and `.byteOffset` (the offset value itself is a Node
// pool detail and is not printed).
const { createHash } = require('crypto')
const FastBuffer = Buffer[Symbol.species]
function truncate(digest, len) {
  return new FastBuffer(digest.buffer, digest.byteOffset, len)
}
const digest = createHash('sha256').update('kex').digest()
const short = truncate(digest, 12)
console.log(short.length, short.toString('hex') === digest.toString('hex').slice(0, 24), Buffer.isBuffer(short))
const sliced = Buffer.from('0123456789abcdef').subarray(4, 12)
const view = truncate(sliced, 5)
console.log(view.toString(), view.byteOffset - sliced.byteOffset)
short[0] ^= 0xff
console.log(short[0] === digest[0])
