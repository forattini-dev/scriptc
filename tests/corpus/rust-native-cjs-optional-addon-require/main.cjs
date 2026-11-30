'use strict'
// ws's buffer-util: an optional native addon (`bufferutil`) replaces the
// JavaScript mask when installed; here it is absent, so the fallback stays.
function _mask (source, mask, output, offset, length) {
  for (let i = 0; i < length; i++) output[offset + i] = source[i] ^ mask[i & 3]
}
module.exports = { mask: _mask }
let loaded = 'fallback'
try {
  const bufferUtil = require('bufferutil-not-installed')
  module.exports.mask = function (source, mask, output, offset, length) {
    if (length < 48) _mask(source, mask, output, offset, length)
    else bufferUtil.mask(source, mask, output, offset, length)
  }
  loaded = 'native'
} catch (e) {
  console.log('optional addon', e.code)
}
const output = Buffer.alloc(4)
module.exports.mask(Buffer.from([1, 2, 3, 4]), Buffer.from([255, 0, 255, 0]), output, 0, 4)
console.log(loaded, output.join(','))
// ws's validation: `isValidUTF8` from an optional `utf-8-validate`.
function _isValidUTF8 (buf) {
  for (let i = 0; i < buf.length; i++) if (buf[i] >= 0x80) return false
  return true
}
let isValidUTF8Impl = _isValidUTF8
try {
  const isValidUTF8 = require('utf-8-validate-not-installed')
  isValidUTF8Impl = function (buf) { return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf) }
} catch (e) {
  console.log('validator', e.code)
}
console.log(isValidUTF8Impl(Buffer.from('ascii')), isValidUTF8Impl(Buffer.from([0xff])))
