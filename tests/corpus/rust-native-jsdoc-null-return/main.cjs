// A JSDoc @return {Number} method that returns null when out of data
// (asn1's Reader#readByte / readLength): JSDoc is a hint in JavaScript.
function Reader(data) {
  this._buf = data
  this._size = data.length
  this._offset = 0
}

/**
 * @param {Boolean} peek
 * @return {Number} the next byte, null if not enough data.
 */
Reader.prototype.readByte = function (peek) {
  if (this._size - this._offset < 1)
    return null
  var b = this._buf[this._offset] & 0xff
  if (!peek)
    this._offset += 1
  return b
}

/** @return {Number} */
Reader.prototype.readLength = function (offset) {
  if (offset === undefined)
    offset = this._offset
  if (offset >= this._size)
    return null
  return this._buf[offset] & 0x7f
}

var reader = new Reader(Buffer.from([0x81, 2]))
console.log(reader.readLength(), reader.readByte(), reader.readByte(), reader.readByte(), reader.readLength())
