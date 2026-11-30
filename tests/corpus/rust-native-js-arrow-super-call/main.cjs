'use strict'
// undici's DecompressHandler calls the decorator base from event listeners:
// `decompressor.on('end', () => { super.onResponseEnd(controller, {}) })`.
const EventEmitter = require('node:events')
class Base {
  constructor () { this.log = [] }
  onResponseEnd (controller, trailers) { this.log.push(`end:${controller}:${Object.keys(trailers).length}`) }
  onResponseError (controller, error) { this.log.push(`error:${controller}:${error.message}`) }
}
class Decompress extends Base {
  #source = new EventEmitter()
  #wire (controller) {
    this.#source.on('end', () => {
      super.onResponseEnd(controller, {})
    })
  }
  start (controller) {
    this.#wire(controller)
    this.#source.on('error', (error) => super.onResponseError(controller, error))
    this.#source.emit('end')
    this.#source.emit('error', new Error('bad gzip'))
    return this.log.join(' ')
  }
}
console.log(new Decompress().start('ctrl'))
