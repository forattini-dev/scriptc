'use strict'
// `instanceof Array` against the global constructor, including asn1's
// precedence slip `(!strings instanceof Array)` (always false).
function check(strings) {
  if ((!strings instanceof Array)) return 'never'
  return strings instanceof Array ? 'array' : 'not array'
}
const typed = [1, 2]
console.log(check(['a']), check('a'), check({ length: 1 }), check(null), typed instanceof Array, 'x' instanceof Array, ({}) instanceof Array)
const erased = JSON.parse('[[1],{"a":1}]')
console.log(erased[0] instanceof Array, erased[1] instanceof Array, erased instanceof Array)
