'use strict'
// redeyed: `new Error('Token %s not found at or after index: %d', tkn, start)`;
// arguments after the options are evaluated, in order, and ignored.
function run() {
  var order = []
  function note(label, value) { order.push(label); return value }
  var tkn = 'if', start = 12
  var error = new Error(note('msg', 'Token not found'), note('tkn', tkn), note('start', start))
  var withCause = new Error('wrapped', { cause: 'root' }, note('extra', 1))
  return [error.message, String(error.cause), withCause.message, withCause.cause, order.join(',')].join(' | ')
}
console.log(run())
