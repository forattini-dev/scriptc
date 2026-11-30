'use strict'
// Functions observing `arguments` called through values whose projected
// views declare fewer parameters (records, returned closures).
function count() { return arguments.length }
const alias = count
const holder = { count }
console.log(count(1, 2), alias(1, 2, 3), holder.count(1))
function make() { return function () { return arguments.length } }
const inner = make()
console.log(inner(1, 2))
