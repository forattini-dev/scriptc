'use strict'
// undici's DecompressHandler passes native zlib Transforms to a private
// method whose JSDoc names them `DecompressorStream`.
const { PassThrough } = require('node:stream')
/** @typedef {import('node:stream').Transform} Transform */
/** @typedef {Transform&import('node:zlib').Zlib} DecompressorStream */
/** @type {Record<string, () => DecompressorStream>} */
const factories = { identity: () => new PassThrough() }
class Handler {
  /** @type {DecompressorStream[]} */
  #decompressors = []
  #events = []
  add () {
    this.#decompressors.push(factories.identity())
    return this
  }
  /**
   * @param {DecompressorStream} decompressor
   * @param {string} label
   * @returns {void}
   */
  #setup (decompressor, label) {
    decompressor.on('marker', (value) => this.#events.push(`${label}:${value}`))
  }
  /**
   * @param {DecompressorStream} decompressor
   * @param {Error} error
   */
  #fail (decompressor, error) {
    decompressor.destroy(error)
  }
  destroyAll () {
    const decompressor = this.#decompressors[0]
    decompressor.on('error', (error) => this.#events.push(`error:${error.message}`))
    this.#fail(decompressor, new Error('bad'))
    return decompressor.destroyed
  }
  start () {
    const decompressor = this.#decompressors[0]
    this.#setup(decompressor, 'first')
    decompressor.emit('marker', 1)
    decompressor.emit('marker', 2)
    return this.#events.join(',')
  }
}
console.log(new Handler().add().start())
const failing = new Handler().add()
console.log(failing.destroyAll())
setImmediate(() => console.log(failing.start()))
