'use strict'
// undici's WrapHandler: a class expression whose methods read a private field,
// invoked through an erased handler value.
const WrapHandler = class WrapHandler {
  #handler
  constructor (handler) { this.#handler = handler }
  static wrap (handler) { return handler.onRequestStart ? handler : new WrapHandler(handler) }
  onData (data) { return this.#handler.onData?.(data) }
  onComplete (trailers) { return this.#handler.onComplete?.(trailers) }
}
const events = []
const handlers = [
  WrapHandler.wrap({ onData: (data) => events.push(`data:${data}`), onComplete: (t) => events.push(`done:${t}`) }),
  WrapHandler.wrap({ onRequestStart () {}, onData: () => events.push('direct'), onComplete: () => events.push('direct done') }),
]
for (const handler of handlers) {
  handler.onData('chunk')
  handler.onComplete('trailers')
}
console.log(events.join(' '))
try {
  handlers[0].onData.call({}, 'x')
} catch (error) {
  console.log(error.name)
}
// A class declared inside a function body also owns private slots.
function makeCounter () {
  class Counter {
    #count = 0
    bump () { this.#count = this.#count + 1; return this.#count }
  }
  return new Counter()
}
const counter = makeCounter()
counter.bump()
console.log('count', counter.bump())
