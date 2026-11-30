'use strict'
// cardinal's highlight: a caught error's message is rewritten in place and
// the same object is rethrown.
function parse(code) {
  if (code.indexOf('(') < 0) throw new SyntaxError('Unexpected end of input')
  return code
}
function highlight(code) {
  try {
    return parse(code)
  } catch (e) {
    e.message = 'Unable to perform highlight. The code contained syntax errors: ' + e.message
    e.line = 3
    throw e
  }
}
console.log(highlight('f()'))
try {
  highlight('broken')
} catch (error) {
  console.log(error.name, error instanceof SyntaxError, error.message, error.line)
}
