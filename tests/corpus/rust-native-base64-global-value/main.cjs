'use strict'
// The atob/btoa globals as first-class values, the way Emscripten glue
// feature-detects them: `"function" === typeof atob ? atob : polyfill`.
var decode = 'function' === typeof atob ? atob : function () { return 'polyfill' }
var encode = typeof btoa === 'function' ? btoa : null
console.log(typeof decode, typeof encode)
console.log(decode('aGVsbG8='), encode('hello'))
var codecs = [atob, btoa]
console.log(codecs.length, codecs[1]('js-rust'), codecs[0](codecs[1]('round trip')))
console.log(encode('42'), decode(encode('true')))
try {
  decode('*')
} catch (error) {
  console.log(error.name, error.message)
}
