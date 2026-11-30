'use strict'
// Legacy loose assert.equal/notEqual (asn1's ber writer validates options
// with `assert.equal(typeof (from), 'object')`).
var assert = require('assert')
function merge(from, to) {
  assert.ok(from)
  assert.equal(typeof (from), 'object')
  assert.ok(to)
  assert.equal(typeof (to), 'object')
  return Object.keys(from).length + Object.keys(to).length
}
console.log(merge({ a: 1 }, { b: 2, c: 3 }))
assert.equal(1, '1')
assert.equal(null, undefined)
assert.equal(NaN, NaN)
assert.notEqual(1, 2)
function attempt(run) {
  try {
    run()
    console.log('passed')
  } catch (error) {
    console.log(error.name, error.code, JSON.stringify(error.message))
  }
}
attempt(function () { assert.equal(1, 2) })
attempt(function () { assert.equal('object', 'string') })
attempt(function () { assert.equal(typeof 'x', 'object') })
attempt(function () { assert.equal(true, 0, 'custom message') })
attempt(function () { assert.notEqual(1, 1) })
attempt(function () { assert.notEqual(1, '1') })
attempt(function () { assert.notEqual(NaN, NaN) })
attempt(function () { assert.equal("it's", 'b') })
attempt(function () { merge(undefined, {}) })
