// Sloppy-mode (no 'use strict') receivers, as in asn1's ber/reader.js:
// prototype accessors read `this`, and a bare or nullish call sees the
// global object.
function Reader(data) {
  this._buf = data
  this._len = data.length
  this._offset = 0
}

Object.defineProperty(Reader.prototype, 'length', {
  enumerable: true,
  get: function () { return (this._len) }
})

Object.defineProperty(Reader.prototype, 'remain', {
  get: function () { return (this._len - this._offset) }
})

Reader.prototype.readByte = function (peek) {
  if (this._len - this._offset < 1) return null
  var b = this._buf[this._offset] & 0xff
  if (!peek) this._offset += 1
  return b
}

var reader = new Reader(Buffer.from([7, 8, 9]))
console.log(reader.length, reader.remain, reader.readByte(), reader.readByte(true), reader.remain)

function receiverKind() { return typeof this }
function isGlobal() { return this === globalThis }
console.log(receiverKind(), isGlobal(), receiverKind.call(null), isGlobal.call(undefined), isGlobal.call(reader), receiverKind.call(reader))
