'use strict'
// ws's completeUpgrade checks `socket.readable` / `socket.writable` on the
// upgraded Duplex before using it, and destroys sockets already finished.
const { Duplex, Readable, Writable } = require('node:stream')
/**
 * @param {Duplex} socket
 */
function completeUpgrade (socket) {
  if (!socket.readable || !socket.writable) {
    socket.destroy()
    return 'rejected'
  }
  return 'upgraded'
}
const live = new Duplex({ read () {}, write (_c, _e, cb) { cb() } })
const gone = new Duplex({ read () {}, write (_c, _e, cb) { cb() } })
gone.destroy()
console.log(completeUpgrade(live), completeUpgrade(gone), live.destroyed, gone.destroyed)
const source = new Readable({ read () {} })
const sink = new Writable({ write (_c, _e, cb) { cb() } })
console.log(source.readable, sink.writable)
source.destroy()
sink.destroy()
console.log(source.readable, sink.writable)
const erased = JSON.parse('{}')
erased.socket = live
console.log(erased.socket.readable, erased.socket.writable)
// ws's createWebSocketStream reads `_writableState.finished` / `_readableState.endEmitted`.
const state = live._writableState
console.log(state.finished, state.ended, state.ending, state.destroyed, live._readableState.endEmitted)
live.destroy()
console.log(live._writableState.destroyed, live._writableState.finished, live.readable, live.writable)
// ws's setSocket: `if (socket.setTimeout) socket.setTimeout(0)` on a value
// documented as a Duplex; a plain Duplex has no such method.
/** @param {Duplex} socket */
function setSocket (socket) {
  return [typeof socket.setTimeout, typeof socket.setNoDelay, typeof socket.on].join(',')
}
console.log(setSocket(new Duplex({ read () {}, write (_c, _e, cb) { cb() } })))
