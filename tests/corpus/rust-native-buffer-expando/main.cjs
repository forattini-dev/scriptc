'use strict'
// ssh2's keyParser/utils keep a read cursor as an ad-hoc property on the
// Buffer being parsed (`buf._pos`) and call Buffer's internal per-encoding
// slice/write methods (`utf8Slice`, `latin1Write`, ...).
function readUInt32BE(buf, offset) {
  return (buf[offset++] * 16777216) + (buf[offset++] * 65536) + (buf[offset++] * 256) + buf[offset]
}

function readString(buffer, start, asString) {
  start = (start || 0)
  if (buffer.length - start < 4) return
  const len = readUInt32BE(buffer, start)
  if (buffer.length - start < 4 + len) return
  const end = start + 4 + len
  buffer._pos = end
  if (asString) return buffer.utf8Slice(start + 4, end)
  return buffer.slice(start + 4, end)
}

const data = Buffer.alloc(32)
data.writeUInt32BE(5, 0)
data.utf8Write('hello', 4, 5)
data.writeUInt32BE(3, 9)
const written = data.latin1Write('éab', 13)
console.log('written', written, data._pos, 'missing' in data, data.hasOwnProperty('_pos'))
console.log(readString(data, 0, true), data._pos)
const tail = readString(data, data._pos)
console.log(tail.hexSlice(0, tail.length), tail.latin1Slice(0, 1), tail.base64Slice(), data._pos, tail._pos)
data._pos += 4
data._pos -= 1
console.log('cursor', data._pos, typeof data._pos, data._pos === 18)
const view = data.subarray(0, 4)
view._pos = 'view'
console.log(view._pos, data._pos, data.slice(0, 2)._pos)
data.label = { kind: 'key' }
console.log(data.label.kind, JSON.stringify(Object.keys(view)), JSON.stringify(Object.keys(data).slice(30)))
console.log(data.toString('hex', 4, 9), data.utf8Slice(4, 9), JSON.stringify(data.utf8Slice()))
