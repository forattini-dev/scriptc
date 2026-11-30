'use strict'
// ssh2's client: `const proto = this._protocol = new Protocol({ onError:
// (err) => { ... proto._destruct ... } })`, a callback capturing the binding
// its own (assignment-chain) initializer creates.
class Protocol {
  constructor(config) {
    this._config = config
    this._destruct = false
    if (config.eager) config.onError(new Error('too early'))
  }
  fail(err) { this._config.onError(err) }
}
class Client {
  connect(eager) {
    const proto = this._protocol = new Protocol({
      eager,
      onError: (err) => {
        if (!proto._destruct) console.log('error', err.message)
      },
    })
    return proto
  }
}
const client = new Client()
const proto = client.connect(false)
console.log(client._protocol === proto)
proto.fail(new Error('handshake failed'))
try {
  new Client().connect(true)
} catch (error) {
  console.log(error.name, error.message)
}
// ssh2's SFTP read_: `const req = (req_ || { len: undefined, cb: (err, data, nb) => { ... req.len ... } })`.
function readRequest(req_, len) {
  const req = (req_ || {
    nb: 0,
    len: undefined,
    cb: (err, data, nb) => {
      req.nb += nb
      return `${req.len}:${req.nb}:${data}`
    },
  })
  req.len = len
  return req
}
const first = readRequest(undefined, 8)
console.log(first.cb(null, 'chunk', 3), readRequest(first, 16) === first, first.cb(null, 'more', 2))
