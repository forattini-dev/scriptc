'use strict'
// ssh2's kex.js: the base KeyExchange.getPublicKey() returns an erased
// field, while Curve25519Exchange overrides it with a typed Buffer result.
class KeyExchange {
  constructor() { this._public = null }
  start() {
    const pubKey = this.getPublicKey()
    return `${this.type}:${pubKey.length}:${Buffer.isBuffer(pubKey)}`
  }
  getPublicKey() {
    this.generateKeys()
    return this._public
  }
}
class Curve25519Exchange extends KeyExchange {
  constructor() { super(); this.type = '25519' }
  generateKeys() { this._public = Buffer.from([1, 2, 3, 4]) }
  getPublicKey() {
    this.generateKeys()
    return Buffer.concat([Buffer.from([0]), this._public])
  }
}
class DHExchange extends KeyExchange {
  constructor() { super(); this.type = 'group' }
  generateKeys() { this._public = Buffer.from([9, 9]) }
}
for (const kex of [new Curve25519Exchange(), new DHExchange()]) {
  console.log(kex.start(), kex.getPublicKey().toString('hex'))
}
