'use strict'
// Babel's async helpers as shipped in readable-stream's from.js:
// `var self = this, args = arguments; ... fn.apply(self, args)`.
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
const sum = _asyncToGenerator(function* (a, b) {
  const first = yield Promise.resolve(a)
  const second = yield b
  return `${first + second}:${arguments.length}`
})
sum(2, 3).then((value) => console.log('sum', value))
const failing = _asyncToGenerator(function* () {
  yield 1
  throw new Error('boom')
})
failing().catch((error) => console.log('caught', error.message))
