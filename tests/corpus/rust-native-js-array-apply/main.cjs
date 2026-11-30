'use strict'
// redeyed: `Array.apply(0, Array(n)).join(' ')` pads a hashbang line, plus
// Array.apply's single-length and RangeError cases.
var code = '#!/usr/bin/env node\nconsole.log(1)'
var hashbang = code.substr(0, code.indexOf('\n') + 1)
var padded = Array.apply(0, Array(hashbang.length)).join(' ') + '\n' + code.substr(hashbang.length)
console.log(JSON.stringify(padded), padded.length === code.length)
var holes = Array.apply(null, [3])
console.log(holes.length, Array.apply(null, [1, 2, 3]).join('+'), Array.apply(null, []).length)
try {
  Array.apply(null, [-1])
} catch (error) {
  console.log(error.name, error.message)
}
