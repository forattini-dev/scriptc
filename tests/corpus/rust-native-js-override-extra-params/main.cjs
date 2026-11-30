'use strict'
// undici's dispatchers: `Dispatcher#close()` overridden by
// `DispatcherBase#close(callback)`, which returns a Promise without one.
const EventEmitter = require('events')
class Dispatcher extends EventEmitter {
  close () { throw new Error('not implemented') }
}
class DispatcherBase extends Dispatcher {
  constructor () { super(); this.closed = false }
  close (callback) {
    if (callback === undefined) {
      return new Promise((resolve) => this.close(() => resolve('promise')))
    }
    if (typeof callback !== 'function') throw new TypeError('invalid callback')
    this.closed = true
    queueMicrotask(() => callback(null, 'callback'))
  }
}
const pool = new DispatcherBase()
pool.close((err, how) => console.log('closed via', how, err))
const viaBase = [new DispatcherBase()]
for (const dispatcher of viaBase) {
  dispatcher.close().then((how) => console.log('closed via', how, dispatcher.closed))
}
const erased = JSON.parse('{}')
erased.p = Promise.resolve(1)
erased.p.then((v) => v + 1).then((v) => { throw new Error('boom ' + v) }).catch((e) => console.log('caught', e.message)).then((v) => console.log('after', v))
// Extra side-effect-free arguments to a fixed JavaScript function are unobservable,
// unless the function reads `arguments`.
function counts () { return arguments.length }
function first (a) { return a }
console.log(counts(1, 'x', null), first(1, 'x', null))
