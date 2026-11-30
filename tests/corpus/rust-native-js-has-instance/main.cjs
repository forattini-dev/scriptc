'use strict'
// readable-stream's Writable: `typeof Symbol` feature probe plus a custom
// Symbol.hasInstance so Duplex streams (whose prototype chain only reaches
// Readable) still pass `instanceof Writable`.
function WritableState() {}
function Writable(options) { this._writableState = new WritableState(options) }
function Readable() {}
function Duplex() { Readable.call(this); this._writableState = new WritableState() }
Object.setPrototypeOf(Duplex.prototype, Readable.prototype)
function Other() {}
var realHasInstance
if (typeof Symbol === 'function' && Symbol.hasInstance && typeof Function.prototype[Symbol.hasInstance] === 'function') {
  realHasInstance = Function.prototype[Symbol.hasInstance]
  Object.defineProperty(Writable, Symbol.hasInstance, {
    value: function value(object) {
      if (realHasInstance.call(this, object)) return true
      if (this !== Writable) return false
      return object && object._writableState instanceof WritableState
    }
  })
}
const duplex = new Duplex()
console.log(typeof Symbol, typeof realHasInstance)
console.log(new Writable({}) instanceof Writable, duplex instanceof Writable, duplex instanceof Readable)
console.log(new Other() instanceof Writable, realHasInstance.call(Writable, duplex), Writable[Symbol.hasInstance].call(Other, duplex))
