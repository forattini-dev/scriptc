'use strict'
// undici's DecoratorHandler forwards `(...args)`; interceptors override the
// hooks with fixed parameters and often return nothing.
class DecoratorHandler {
  #handler
  constructor (handler) { this.#handler = handler }
  onResponseEnd (...args) { return this.#handler.onResponseEnd?.(...args) }
}
class DumpHandler extends DecoratorHandler {
  #seen = []
  onResponseEnd (controller, trailers) {
    this.#seen.push(`${controller}:${Object.keys(trailers ?? {}).join('+')}`)
    super.onResponseEnd(controller, trailers)
  }
  seen () { return this.#seen.join(',') }
}
const sink = []
const inner = { onResponseEnd: (controller, trailers) => { sink.push(`inner:${controller}`); return 'done' } }
const dump = new DumpHandler(inner)
const plain = new DecoratorHandler(inner)
const handlers = [dump, plain]
const results = handlers.map((handler) => handler.onResponseEnd('c1', { etag: 'x' }))
console.log(results.map((value) => String(value)).join(','), dump.seen(), sink.join(','))
console.log(dump.onResponseEnd('c2'), dump.seen())
