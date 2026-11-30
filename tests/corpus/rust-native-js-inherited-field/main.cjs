'use strict'
// ssh2's kex.js: subclasses assign fields the base constructor created
// (`this._step = 1`, `++this._step`, `this._step = null`-free resets).
class KeyExchange {
  constructor(name) {
    this.name = name
    this._step = 1
    this.done = false
  }
  advance() {
    ++this._step
    return this._step
  }
}
class GroupExchange extends KeyExchange {
  constructor(name, bits) {
    super(name)
    this.bits = bits
  }
  restart() {
    this._step = 1
    this.done = true
    return this._step
  }
}
class Plain extends KeyExchange {
  parse() {
    this._step = this._step + 10
    return this._step
  }
}
const group = new GroupExchange('gex', 2048)
console.log(group.advance(), group.advance(), group.restart(), group.done, group.bits)
const plain = new Plain('p')
console.log(plain.parse(), plain.advance(), plain.name, plain.done)
