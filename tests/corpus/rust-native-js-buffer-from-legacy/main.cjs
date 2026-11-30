'use strict'
// buffer-from 1.1.2 (MIT, copied as buffer-from.cjs): its legacy
// `new Buffer(value)` branch compiles; the modern Buffer.from paths run.
const bufferFrom = require('./buffer-from.cjs')
console.log(bufferFrom('sftp').toString('hex'), bufferFrom('aGk=', 'base64').toString(), bufferFrom([1, 2, 3]).length)
const ab = new Uint8Array([9, 8, 7, 6]).buffer
console.log(bufferFrom(ab, 1, 2).toString('hex'))
try {
  bufferFrom(5)
} catch (error) {
  console.log(error.message)
}
