'use strict'
// ws's Sender tags frame options with a private symbol key next to its
// JSDoc-documented fields.
const kByteLength = Symbol('kByteLength')
class Sender {
  constructor () { this.bufferedBytes = 0 }
  /**
   * @param {Buffer|string} data
   * @param {Object} options
   * @param {boolean} [options.fin]
   * @param {number} [options.opcode]
   */
  dispatch (data, options) {
    this.bufferedBytes += options[kByteLength]
    return `${options.opcode}:${options.fin}:${options[kByteLength]}`
  }
  send (data) {
    const buf = Buffer.from(data)
    return this.dispatch(buf, { [kByteLength]: buf.length, fin: true, opcode: 1 })
  }
}
const sender = new Sender()
console.log(sender.send('hello'), sender.send('ça'), sender.bufferedBytes)
const plain = { fin: false, opcode: 2 }
console.log(plain[kByteLength], Object.getOwnPropertySymbols({ [kByteLength]: 3 }).length)
