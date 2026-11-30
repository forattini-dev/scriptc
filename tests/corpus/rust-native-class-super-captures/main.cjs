'use strict'
// ssh2's kex.js: KeyExchange subclasses defined in one IIFE, whose base
// constructor reads bindings captured from that scope.
const PREFIX = 'kex'
const createKeyExchange = (() => {
  const SUFFIX = '!'
  class KeyExchange {
    constructor(negotiated, protocol, remoteKexinit) {
      this.label = `${PREFIX}:${negotiated}:${protocol}:${remoteKexinit}${SUFFIX}`
    }
  }
  class Curve25519Exchange extends KeyExchange {
    constructor(hashName, ...args) {
      super(...args)
      this.hashName = hashName
    }
  }
  class DHExchange extends KeyExchange {
    constructor(group, hashName, ...rest) {
      super(rest[0], rest[1], rest[2])
      this.group = `${group}/${hashName}`
    }
  }
  class DHGroupExchange extends KeyExchange {
    constructor(hashName, ...args) {
      super(...args)
      this.count = this.label.length
      this.group = `groupex/${hashName}`
    }
  }
  return (negotiated, ...args) => {
    const kind = negotiated
    args = [negotiated, ...args]
    if (kind === 'curve') return new Curve25519Exchange('sha256', ...args)
    if (kind === 'dh') return new DHExchange('modp14', 'sha1', ...args)
    return new DHGroupExchange('sha256', ...args)
  }
})()
const curve = createKeyExchange('curve', 'p', 'r')
const dh = createKeyExchange('dh', 'p', 'r')
const gex = createKeyExchange('gex', 'p', 'r')
console.log(curve.label, curve.hashName)
console.log(dh.label, dh.group)
console.log(gex.label, gex.group, gex.count)
