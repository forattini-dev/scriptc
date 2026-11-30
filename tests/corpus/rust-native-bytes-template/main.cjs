'use strict'
// String conversion of typed arrays (ssh2's Protocol.js builds its identity
// line with `${IDENT_RAW}\r\n` over a Buffer).
const IDENT_RAW = Buffer.from('SSH-2.0-ssh2js1.17.0')
const IDENT = Buffer.from(`${IDENT_RAW}\r\n`)
console.log(IDENT.length, JSON.stringify(IDENT.toString()))
const view = new Uint8Array([1, 2, 3])
const words = new Int16Array([-1, 300])
console.log(`${view}|${words}|` + view + String(Buffer.from('é')))
