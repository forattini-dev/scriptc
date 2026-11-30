'use strict'
// ssh2's keygen.js wipes key material with `key.fill(0)`; Buffer.fill with a
// numeric value and optional offset/end, plus Node's range errors.
const key = Buffer.from('0123456789abcdef')
const iv = Buffer.from('fedcba9876543210')
console.log(key.fill(0) === key, key.toString('hex'))
console.log(iv.fill(0x41, 4).toString(), iv.fill(0x42, 2, 6).toString())
console.log(Buffer.from('xyz').fill(256 + 7).toString('hex'), Buffer.from('ab').fill(-1).toString('hex'))
for (const [offset, end] of [[-1, 2], [0, 99]]) {
  try {
    Buffer.alloc(4).fill(1, offset, end)
  } catch (error) {
    console.log(error.code, error.message)
  }
}
