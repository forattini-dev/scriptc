'use strict'
// readable-stream's environment probe: a constructor looked up on whichever
// global object exists, with a dummy function fallback, then used with
// instanceof and Buffer conversion.
var Buffer = require('buffer').Buffer
var OurUint8Array = (typeof global !== 'undefined' ? global : typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : {}).Uint8Array || function () {}
var Missing = (typeof global !== 'undefined' ? global : {}).NoSuchConstructor || function () {}

function _uint8ArrayToBuffer(chunk) {
  return Buffer.from(chunk)
}
function _isUint8Array(obj) {
  return Buffer.isBuffer(obj) || obj instanceof OurUint8Array
}

console.log(typeof OurUint8Array, OurUint8Array === Uint8Array, typeof Missing)
console.log(_isUint8Array(new Uint8Array([1, 2])), _isUint8Array(Buffer.from('a')), _isUint8Array('text'), _isUint8Array([1]))
console.log(_uint8ArrayToBuffer(new Uint8Array([104, 105])).toString())
console.log(new Uint8Array(1) instanceof Missing)
