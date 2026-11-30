'use strict'
// Direct builtins called with spread arguments (ssh2's keygen.js:
// `generateKeyPair_(...args, callback)`).
const { timingSafeEqual, randomFillSync } = require('crypto')
const pair = [Buffer.from('ab'), Buffer.from('ab')]
console.log(timingSafeEqual(...pair), timingSafeEqual(...[Buffer.from('a')], Buffer.from('b')))
const target = Buffer.alloc(4)
const extra = [1]
console.log(randomFillSync(target, ...extra) === target)
