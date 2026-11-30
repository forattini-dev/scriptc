'use strict'
// undici's DecoratorHandler forwards every hook with
// `this.#handler.onX?.(...args)`, skipping hooks the wrapped handler lacks.
class DecoratorHandler {
  #handler
  constructor (handler) { this.#handler = handler }
  onRequestStart (...args) { return this.#handler.onRequestStart?.(...args) }
  onResponseData (...args) { return this.#handler.onResponseData?.(...args) }
}
const events = []
const full = new DecoratorHandler({
  label: 'full',
  onRequestStart (controller, context) { events.push(`${this.label} start ${controller} ${context}`); return 'started' },
  onResponseData (controller, chunk) { events.push(`${this.label} data ${chunk}`); return chunk.length }
})
const partial = new DecoratorHandler({ onResponseData: (controller, chunk) => chunk.toUpperCase() })
console.log(full.onRequestStart('ctrl', 'ctx'), full.onResponseData('ctrl', 'abc'))
console.log(partial.onRequestStart('ctrl'), partial.onResponseData('ctrl', 'xyz'))
const extra = ['c', 'd']
console.log(full.onResponseData('ctrl', ...extra))
console.log(events.join(' | '))
