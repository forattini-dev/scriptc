'use strict'
// ssh2's generateKEXVal: key material derived with a hash named at runtime,
// reached through a function value.
const { createHash } = require('crypto')
function generateKEXVal(len, hashName, secret, exchangeHash, sessionID, char) {
  let digest = createHash(hashName)
    .update(secret)
    .update(exchangeHash)
    .update(char)
    .update(sessionID)
    .digest()
  while (digest.length < len) {
    const chunk = createHash(hashName).update(secret).update(exchangeHash).update(digest).digest()
    const extended = Buffer.allocUnsafe(digest.length + chunk.length)
    extended.set(digest, 0)
    extended.set(chunk, digest.length)
    digest = extended
  }
  return digest.subarray(0, len)
}
const derive = { fn: generateKEXVal }
const secret = Buffer.from('secret')
const exchange = Buffer.from('exchange')
const session = Buffer.from('session')
for (const name of ['sha256', 'sha512', 'sha1']) {
  console.log(name, derive.fn(40, name, secret, exchange, session, 'A').toString('hex'))
}
try {
  derive.fn(16, 'whirlpool-x', secret, exchange, session, 'B')
} catch (error) {
  console.log(error.message)
}
