'use strict'
// ssh2's kex.js: an exchange hash built through a held handle with helper
// updates, finished by `hash.digest()` (a raw Buffer).
const { createHash } = require('crypto')
function hashString(hash, buf) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(buf.length, 0)
  hash.update(len)
  hash.update(buf)
}
const hash = createHash('sha256')
hashString(hash, Buffer.from('SSH-2.0-client'))
hashString(hash, Buffer.from('SSH-2.0-server'))
const exchangeHash = hash.digest()
console.log(Buffer.isBuffer(exchangeHash), exchangeHash.length, exchangeHash.toString('hex'))
try {
  hash.digest()
} catch (error) {
  console.log(error.code, error.message)
}
