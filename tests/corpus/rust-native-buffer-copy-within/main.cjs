'use strict'
// Buffer/Uint8Array copyWithin: target/start/end forms, negative and
// clamped indices, overlapping moves, and the socks ReceiveBuffer pattern.
class ReceiveBuffer {
  constructor(size = 8) {
    this.buffer = Buffer.allocUnsafe(size)
    this.offset = 0
  }
  append(data) {
    if (this.offset + data.length >= this.buffer.length) {
      const tmp = this.buffer
      this.buffer = Buffer.allocUnsafe(this.buffer.length + data.length + 8)
      tmp.copy(this.buffer)
    }
    data.copy(this.buffer, this.offset)
    return (this.offset += data.length)
  }
  get(length) {
    const value = Buffer.allocUnsafe(length)
    this.buffer.slice(0, length).copy(value)
    this.buffer.copyWithin(0, length, length + this.offset - length)
    this.offset -= length
    return value
  }
}

const received = new ReceiveBuffer()
received.append(Buffer.from('hello'))
received.append(Buffer.from('world!'))
console.log(received.get(5).toString(), received.offset)
console.log(received.get(6).toString(), received.offset)

const forms = [
  [0, 3],
  [1, 0, 3],
  [-2, 0],
  [2, -3, -1],
  [0, 10],
  [5, 0, 2],
]
for (const [target, start, end] of forms) {
  const buf = Buffer.from([1, 2, 3, 4, 5, 6])
  const result = end === undefined ? buf.copyWithin(target, start) : buf.copyWithin(target, start, end)
  console.log(target, start, end, Array.from(buf).join(','), result === buf)
}

const view = new Uint8Array([9, 8, 7, 6, 5])
view.copyWithin(1, 3)
console.log(Array.from(view).join(','))
const sub = Buffer.from('abcdefgh').subarray(2, 6)
sub.copyWithin(0, 2)
console.log(sub.toString())

// Erased receivers (unchecked JavaScript parameters) use the same operations.
function describe(data) {
  const copy = Buffer.alloc(3)
  const copied = data.copy(copy, 1, 0, 2)
  return [
    data.toString('hex'),
    data.toString('utf8', 1, 3),
    data.slice(1, 3).toString(),
    data.subarray(-2).toString(),
    data.equals(Buffer.from('abcd')),
    data.readUInt8(0),
    data.readUInt16BE(1),
    data.readUInt32BE(0),
    copied,
    copy.toString('hex'),
  ].join(' ')
}
console.log(describe(Buffer.from('abcd')))
console.log(describe(Buffer.from('wxyz')))
const erased = [Buffer.from('012345')]
erased[0].copyWithin(0, 3)
console.log(erased[0].toString())
