'use strict'
// A real Emscripten module (ssh2's Poly1305, MIT licensed, copied from
// ssh2@1.17.0 lib/protocol/crypto/poly1305.js, as poly1305.cjs): base64-embedded wasm,
// instantiate, heap views over memory.buffer, cwrap/ccall with array args.
const load = require('./poly1305.cjs')
load().then((m) => {
  const out = m._malloc(16)
  const auth = m.cwrap('poly1305_auth', null, ['number', 'array', 'number', 'array', 'number', 'array'])
  const key = Buffer.from('85d6be7857556d337f4452fe42d506a80103808afb0db2fd4abff6af4149f51b', 'hex')
  const message = Buffer.from('Cryptographic Forum Research Group')
  auth(out, message, message.length, message, 0, key)
  console.log('rfc8439', Buffer.from(m.HEAPU8.subarray(out, out + 16)).toString('hex'))
  auth(out, message.subarray(0, 10), 10, message.subarray(10), message.length - 10, key)
  console.log('split', Buffer.from(m.HEAPU8.subarray(out, out + 16)).toString('hex'))
  console.log(typeof m._free, m.HEAP32.length > 0, m.HEAP8.length === m.HEAPU8.length)
})
