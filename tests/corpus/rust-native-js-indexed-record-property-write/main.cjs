'use strict'
// A JSDoc dictionary type receives both a named property write and a
// symbol-keyed write.
/** @type {Record<string, number>} */
const counts = {}
counts.alpha = 1
counts.beta = counts.alpha + 1
const kHidden = Symbol('hidden')
counts[kHidden] = 3
console.log(JSON.stringify(counts), Object.keys(counts).length, counts[kHidden])
