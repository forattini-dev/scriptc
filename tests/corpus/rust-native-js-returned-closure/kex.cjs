'use strict'
const createKeyExchange = (() => {
  class Exchange {
    constructor(kind, ...extra) {
      this.kind = kind
      this.extra = extra.length
    }
  }
  return (negotiated, ...args) => {
    if (typeof negotiated !== 'object' || negotiated === null) throw new Error('Invalid negotiated argument')
    const kexType = negotiated.kex
    if (typeof kexType === 'string') {
      args = [negotiated, ...args]
      switch (kexType) {
        case 'curve25519-sha256':
          return new Exchange('curve', ...args)
        default:
          throw new Error(`Unsupported key exchange algorithm: ${kexType}`)
      }
    }
    throw new Error(`Invalid key exchange type: ${kexType}`)
  }
})()
module.exports = { createKeyExchange }
