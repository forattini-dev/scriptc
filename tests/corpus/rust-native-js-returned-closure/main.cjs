'use strict'
// ssh2's kex.js createKeyExchange: an IIFE returns a rest-parameter arrow
// function that dispatches on its first argument.
const { createKeyExchange } = require('./kex.cjs')

const kex = createKeyExchange({ kex: 'curve25519-sha256' }, 'self', 'payload')
console.log(kex.kind, kex.extra)
for (const bad of [null, { kex: 'nope' }, { kex: 7 }]) {
  try {
    createKeyExchange(bad)
  } catch (error) {
    console.log(error.message)
  }
}
