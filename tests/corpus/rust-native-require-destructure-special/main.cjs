'use strict'
// `const { ... } = require('crypto')` where the members have dedicated call
// lowerings and no function-value form: the destructured bindings must not
// read themselves (a TDZ ReferenceError) while the module initializes.
const { createHash, createHmac, randomBytes } = require('crypto')
console.log(typeof createHash, typeof createHmac)
console.log(createHash('sha256').update('x').digest('hex'))
console.log(createHmac('sha1', 'k').update('d').digest('hex'))
console.log(randomBytes(8).length)
