'use strict'
// readable-stream's WritableState.buffer: a getter computed by a deprecation
// wrapper (`get: deprecate(function () {...}, message)`).
function deprecate(fn, message) {
  let warned = false
  return function deprecated() {
    if (!warned) {
      warned = true
      console.log('deprecated:', message)
    }
    return fn.apply(this, arguments)
  }
}
function WritableState() { this.items = [1, 2, 3] }
WritableState.prototype.getBuffer = function () { return this.items.slice() }
Object.defineProperty(WritableState.prototype, 'buffer', {
  get: deprecate(function writableStateBufferGetter() {
    return this.getBuffer()
  }, 'state.buffer is deprecated'),
})
const state = new WritableState()
console.log(state.buffer.length, state.buffer.join(','))
