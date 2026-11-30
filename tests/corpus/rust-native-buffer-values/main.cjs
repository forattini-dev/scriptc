'use strict'
// The buffer module and Buffer as runtime values: safer-buffer (copied as
// safer.cjs) enumerates and copies them; asn1-style consumers then use the
// copied statics.
const buffer = require('buffer')
const safer = require('./safer.cjs')
const Buffer = safer.Buffer

const moduleKeys = []
for (const key in buffer) moduleKeys.push(key)
console.log('buffer', moduleKeys.join(','))
console.log('safer', Object.keys(safer).join(','))
console.log('Safer', Object.keys(Buffer).join(','))
console.log(typeof require('buffer').Buffer, require('buffer').Buffer.poolSize, buffer.hasOwnProperty('Buffer'), buffer.hasOwnProperty('nope'))
console.log(safer.kMaxLength, safer.kStringMaxLength, JSON.stringify(safer.constants), safer.INSPECT_MAX_BYTES)

const a = Buffer.alloc(4)
const b = Buffer.alloc(3, 'ab')
const c = Buffer.from('hello')
const d = Buffer.from([1, 2, 3])
console.log(a.toString('hex'), b.toString(), c.toString('base64'), d.toString('hex'))
console.log(Buffer.isBuffer(c), Buffer.isBuffer('x'), Buffer.byteLength('héllo'), Buffer.compare(c, Buffer.from('help')), Buffer.isEncoding('hex'), Buffer.isEncoding('nope'))
console.log(Buffer.allocUnsafe === undefined, typeof Buffer.allocUnsafeSlow, typeof require("buffer").Buffer.concat)
console.log(buffer.isUtf8(Buffer.from('ok')), buffer.btoa('hi'), buffer.atob('aGk='))
