'use strict'
// ssh2's protocol/zlib.js: Node's internal zlib binding handle reached through
// `createInflate()._handle.constructor`, driven with writeSync and a
// Uint32Array write state (zlib@openssh.com packet compression).
const { kMaxLength } = require('buffer')
const {
  createInflate,
  constants: { DEFLATE, INFLATE, Z_DEFAULT_CHUNK, Z_DEFAULT_COMPRESSION, Z_DEFAULT_MEMLEVEL, Z_DEFAULT_STRATEGY, Z_DEFAULT_WINDOWBITS, Z_PARTIAL_FLUSH },
} = require('zlib')
const ZlibHandle = createInflate()._handle.constructor
console.log(typeof ZlibHandle, ZlibHandle.name, kMaxLength > 0, DEFLATE, INFLATE, Z_DEFAULT_CHUNK, Z_PARTIAL_FLUSH)

function zlibOnError(message, errno, code) {
  const error = new Error(message)
  error.errno = errno
  error.code = code
  this._owner._err = error
}

class Zlib {
  constructor(mode) {
    this._err = undefined
    this._writeState = new Uint32Array(2)
    this._chunkSize = Z_DEFAULT_CHUNK
    this._outBuffer = Buffer.allocUnsafe(this._chunkSize)
    this._outOffset = 0
    this._handle = new ZlibHandle(mode)
    this._handle._owner = this
    this._handle.onerror = zlibOnError
    this._handle.init(Z_DEFAULT_WINDOWBITS, Z_DEFAULT_COMPRESSION, Z_DEFAULT_MEMLEVEL, Z_DEFAULT_STRATEGY, this._writeState, () => {}, undefined)
  }
  writeSync(chunk) {
    const handle = this._handle
    let availInBefore = chunk.length
    let availOutBefore = this._chunkSize - this._outOffset
    let inOff = 0
    const parts = []
    while (true) {
      handle.writeSync(Z_PARTIAL_FLUSH, chunk, inOff, availInBefore, this._outBuffer, this._outOffset, availOutBefore)
      if (this._err) throw this._err
      const availOutAfter = this._writeState[0]
      const availInAfter = this._writeState[1]
      const have = availOutBefore - availOutAfter
      if (have > 0) {
        parts.push(Buffer.from(this._outBuffer.slice(this._outOffset, this._outOffset + have)))
        this._outOffset += have
      }
      if (availOutAfter === 0 || this._outOffset >= this._chunkSize) {
        availOutBefore = this._chunkSize
        this._outOffset = 0
        this._outBuffer = Buffer.allocUnsafe(this._chunkSize)
      }
      if (availOutAfter === 0) {
        inOff += availInBefore - availInAfter
        availInBefore = availInAfter
      } else {
        break
      }
    }
    return Buffer.concat(parts)
  }
}

const writer = new Zlib(DEFLATE)
const reader = new Zlib(INFLATE)
for (const text of ['hello hello hello hello', 'second packet', 'x'.repeat(40000)]) {
  const packed = writer.writeSync(Buffer.from(text))
  const unpacked = reader.writeSync(packed)
  console.log(packed.length, packed.length < 64 ? packed.toString('hex') : packed.subarray(0, 8).toString('hex'), unpacked.length, unpacked.toString() === text)
}
writer._handle.close()
const broken = new Zlib(INFLATE)
try {
  broken.writeSync(Buffer.from('not a zlib stream'))
} catch (error) {
  console.log(error.message, error.errno, error.code)
}
console.log(Object.keys(broken._handle).join(','))
