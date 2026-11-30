'use strict'
// ssh2's keygen.js: one function result consumed through `let ret; ret = f()`
// (an undefined-capable slot) and through a direct `return f()`.
function convertKeys(type, pub, priv) {
  if (type !== 'ed25519') return new Error(`Unsupported key type: ${type}`)
  return { private: `${priv}!`, public: `${pub}?` }
}
const api = {
  generate(type, cb) {
    let ret
    try {
      ret = convertKeys(type, 'P', 'Q')
    } catch (error) {
      return cb(error)
    }
    cb(null, ret)
  },
  generateSync(type) {
    return convertKeys(type, 'P', 'Q')
  },
}
api.generate('ed25519', (error, keys) => console.log(error, keys.private, keys.public))
console.log(api.generateSync('ed25519').public, api.generateSync('rsa').message)
