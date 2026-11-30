'use strict'
// A JavaScript for-of head binding the body reassigns with another type
// (ssh2's handlers.js: `type = +type` over Object.entries keys).
const TABLE = new Array(8)
const handlers = { 1: () => 'one', 3: () => 'three', x: () => 'bad' }
for (let [type, handler] of Object.entries(handlers)) {
  type = +type
  if (isFinite(type) && type >= 0 && type < TABLE.length) TABLE[type] = handler
}
console.log(TABLE.map((h) => (h ? h() : '-')).join(','))
for (let word of ['a', 'bb']) {
  word += word.length
  console.log(word)
}
