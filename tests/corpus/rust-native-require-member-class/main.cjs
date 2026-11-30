'use strict'
// ssh2's SFTP.js: `const ReadableStream = require('stream').Readable` binds
// the real class value (not a read from the function-only module object).
const ReadableStream = require('stream').Readable
const WritableStream = require('stream').Writable
const EventEmitter = require('events').EventEmitter
console.log(typeof ReadableStream, ReadableStream.name, WritableStream.name, typeof EventEmitter)
const stream = new ReadableStream({ read() {} })
console.log(stream instanceof ReadableStream, stream instanceof EventEmitter)
const emitter = new EventEmitter()
emitter.on('ready', (value) => console.log('ready', value))
emitter.emit('ready', 42)
// A destructured native class used with function-style `.call(this, o)`
// inside a constructor that is compiled but not invoked here.
const { Readable } = require('stream')
function LegacyStream(options) {
  Readable.call(this, options)
}
console.log(typeof LegacyStream)
