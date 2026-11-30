'use strict'
// A module that destructures EventEmitter must not make another module's
// destructured URL constructor resolve to the EventEmitter class (undici's
// socks5 agent beside its event-based dispatchers).
const { Bus } = require('./events.cjs')
const { URL } = require('node:url')
const bus = new Bus()
const url = new URL('http://example.com:8080/x')
console.log(url.hostname, url.port, typeof bus.on, bus.emit('none'))
