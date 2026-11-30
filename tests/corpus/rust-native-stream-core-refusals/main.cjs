'use strict'
// Source subclasses of Node streams (undici's BodyReadable) load and keep
// their EventEmitter identity; the buffering state machine behind push,
// write, end, pause and resume is not ported, so those calls are only
// reached through branches this program does not take.
const { Readable, Writable } = require('node:stream')
class BodyReadable extends Readable {
  constructor () { super({ read () {} }); this.bytes = 0 }
  push (chunk) {
    if (chunk) this.bytes += chunk.length
    return super.push(chunk)
  }
  pauseIfIdle (idle) { return idle ? super.pause() : this }
}
class Sink extends Writable {
  constructor () { super({ write (_chunk, _encoding, callback) { callback() } }) }
  flush (data) { return data ? this.write(data) : false }
}
const body = new BodyReadable()
const sink = new Sink()
body.on('marker', (value) => console.log('marker', value))
console.log(body.emit('marker', 1), body.pauseIfIdle(false) === body, sink.flush(null))
console.log(body instanceof Readable, sink instanceof Writable, body.bytes)
