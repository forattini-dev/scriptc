'use strict'
// undici's BodyReadable: overrides that call `super` are dispatched through an
// erased receiver (the response body handed to user code).
const { Readable } = require('node:stream')
class Base {
  describe (label) { return `base:${label}` }
  greet () { return 'hello' }
}
class Derived extends Base {
  constructor () { super(); this.calls = 0 }
  describe (label) {
    this.calls += 1
    return `derived(${super.describe(label)})`
  }
  greet () { return super.greet().toUpperCase() }
}
const erased = JSON.parse('{}')
erased.value = new Derived()
console.log(erased.value.describe('x'), erased.value.greet(), erased.value.calls)

class BodyReadable extends Readable {
  constructor () { super({ read () {} }); this.reading = false }
  on (event, listener) {
    if (event === 'data' || event === 'readable') this.reading = true
    return super.on(event, listener)
  }
}
const body = new BodyReadable()
const holder = JSON.parse('{}')
holder.body = body
const returned = holder.body.on('ready', (value) => console.log('ready', value, body.reading))
console.log('chained', returned === body, body.reading)
holder.body.on('readable', () => {})
console.log('reading', body.reading, body.emit('ready', 7))

// A plain EventEmitter subclass overriding `on` and `emit`, typed and erased.
const EventEmitter = require('node:events')
class Tracked extends EventEmitter {
  on (event, listener) {
    console.log('override on', event)
    return super.on(event, listener)
  }
  emit (event, ...args) {
    console.log('override emit', event, args.length)
    return super.emit(event, ...args)
  }
}
const tracked = new Tracked()
const box = JSON.parse('{}')
box.tracked = tracked
box.tracked.on('x', (value) => console.log('x listener', value))
tracked.on('y', () => console.log('y listener'))
console.log(box.tracked.emit('x', 1), tracked.emit('y'), tracked.emit('none'))
