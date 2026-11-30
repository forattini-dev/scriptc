'use strict'
// readable-stream's errors.js: a class per createErrorType() call whose base
// is a defaulted parameter (Error unless a caller passes TypeError).
const codes = {}

function createErrorType(code, message, Base) {
  if (!Base) {
    Base = Error
  }

  function getMessage(arg1, arg2, arg3) {
    if (typeof message === 'string') {
      return message
    } else {
      return message(arg1, arg2, arg3)
    }
  }

  class NodeError extends Base {
    constructor(arg1, arg2, arg3) {
      super(getMessage(arg1, arg2, arg3))
    }
  }

  NodeError.prototype.name = Base.name
  NodeError.prototype.code = code

  codes[code] = NodeError
}

createErrorType('ERR_STREAM_PUSH_AFTER_EOF', 'stream.push() after EOF')
createErrorType('ERR_METHOD_NOT_IMPLEMENTED', function (name) {
  return 'The ' + name + ' method is not implemented'
})
createErrorType('ERR_STREAM_NULL_VALUES', 'May not write null values to stream', TypeError)

const eof = new codes.ERR_STREAM_PUSH_AFTER_EOF()
const missing = new codes.ERR_METHOD_NOT_IMPLEMENTED('_read()')
const nulls = new codes.ERR_STREAM_NULL_VALUES()
for (const error of [eof, missing, nulls]) {
  console.log(error.name, error.code, error.message, error instanceof Error, error instanceof TypeError)
}
console.log(Object.keys(codes).join(','), codes.ERR_STREAM_PUSH_AFTER_EOF === codes.ERR_METHOD_NOT_IMPLEMENTED)
try {
  throw new codes.ERR_STREAM_NULL_VALUES()
} catch (error) {
  console.log('caught', error.code, error instanceof codes.ERR_STREAM_NULL_VALUES, error instanceof codes.ERR_STREAM_PUSH_AFTER_EOF)
}
