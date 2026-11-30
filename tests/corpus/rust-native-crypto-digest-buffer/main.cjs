'use strict'
// createHash/createHmac chains as ssh2's keyParser writes them: `.digest()`
// returning a Buffer, Buffer keys and data, and updates whose static type is
// erased (a parameter that is a Buffer or a string at runtime).
const { createHash, createHmac } = require('crypto')

function evpKey(passphrase, iv) {
  let key = createHash('md5').update(passphrase).update(iv).digest()
  while (key.length < 32) {
    key = Buffer.concat([key, createHash('md5').update(key).update(passphrase).update(iv).digest()])
  }
  return key.subarray(0, 32)
}

const iv = Buffer.from('0011223344556677', 'hex')
const fromBuffer = evpKey(Buffer.from('secret'), iv)
const fromString = evpKey('secret', iv)
console.log(Buffer.isBuffer(fromBuffer), fromBuffer.length, fromBuffer.toString('hex'))
console.log(fromString.equals(fromBuffer))

const macKey = createHash('sha1').update('putty-private-key-file-mac-key').update(Buffer.from('pw')).digest()
console.log(macKey.length, createHmac('sha1', macKey).update(Buffer.from('mac data')).digest('hex'))
console.log(createHmac('sha256', macKey).update('text data').digest().toString('base64'))
console.log(createHmac('sha256', 'string key').update(Buffer.from([1, 2, 3])).digest('hex'))
console.log(createHash('sha256').digest().length, createHash('sha512').update('x').digest().subarray(0, 4).toString('hex'))

const { timingSafeEqual } = require('crypto')
console.log(timingSafeEqual(Buffer.from('abc'), Buffer.from('abc')), timingSafeEqual(Buffer.from('abc'), Buffer.from('abd')))
try {
  timingSafeEqual(Buffer.from('a'), Buffer.from('ab'))
} catch (error) {
  console.log(error.name, error.code, error.message)
}
console.log(typeof createHmac)
