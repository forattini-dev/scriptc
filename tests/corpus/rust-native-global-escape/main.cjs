'use strict';
// fast-uri's normalizer escapes non-path characters with the Annex B global.
function isPathCharacter(ch) { return /[A-Za-z0-9\-._~!$&'()*+,;=:@/]/.test(ch); }
function normalize(input) {
  let output = '';
  for (let i = 0; i < input.length; i++) output += isPathCharacter(input[i]) ? input[i] : escape(input[i]);
  return output;
}
console.log(normalize('/a b/ç?x#y'), escape('Az09@*_+-./ \u00e9\u20ac'), escape(42), escape(), unescape(escape('\u{1F600}')).length);
