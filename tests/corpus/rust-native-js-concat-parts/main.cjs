'use strict'
// concat-stream's stringConcat: one `strings` slot holding a list of strings
// and Buffers, then the concatenated Buffer, then the decoded string.
function isBufferish (p) {
  return typeof p === 'string' || Array.isArray(p) || (p && typeof p.subarray === 'function')
}
function stringConcat (parts) {
  var strings = []
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i]
    if (typeof p === 'string') {
      strings.push(p)
    } else if (Buffer.isBuffer(p)) {
      strings.push(p)
    } else if (isBufferish(p)) {
      strings.push(Buffer.from(p))
    } else {
      strings.push(Buffer.from(String(p)))
    }
  }
  if (Buffer.isBuffer(parts[0])) {
    strings = Buffer.concat(strings)
    strings = strings.toString('utf8')
  } else {
    strings = strings.join('')
  }
  return strings
}
console.log(stringConcat(['a', 'b', 'c']), stringConcat([Buffer.from('x'), Buffer.from('yz')]), stringConcat(['n', 7]))
