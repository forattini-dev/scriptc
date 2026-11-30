'use strict'
// ssh2's zlib.js: output collected as one Buffer, then promoted to a list
// of Buffers once a second chunk arrives (`buffers.push === undefined`).
function collect(chunks) {
  let buffers
  let nread = 0
  for (const out of chunks) {
    if (!buffers)
      buffers = out
    else if (buffers.push === undefined)
      buffers = [buffers, out]
    else
      buffers.push(out)
    nread += out.byteLength
  }
  if (!buffers) return 'empty'
  const joined = buffers.push === undefined ? buffers : Buffer.concat(buffers, nread)
  return `${nread}:${joined.toString()}`
}
console.log(collect([]), collect([Buffer.from('one')]), collect([Buffer.from('a'), Buffer.from('b'), Buffer.from('c')]))
