'use strict'
// ssh2's Client#sftp(env, cb): an optional leading argument shuffled away
// (`cb = env; env = undefined`) when the caller passes only a callback.
class Client {
  sftp(env, cb) {
    if (typeof env === 'function') {
      cb = env
      env = undefined
    }
    setImmediate(() => cb(null, env === undefined ? 'no env' : `env ${Object.keys(env).join(',')}`))
    return this
  }
  exec(command, options, cb) {
    if (typeof options === 'function') {
      cb = options
      options = null
    }
    cb(null, `${command}:${options === null ? 'defaults' : options.pty}`)
  }
}
const client = new Client()
client.sftp((err, value) => console.log('sftp', err, value))
client.sftp({ LANG: 'C' }, (err, value) => console.log('sftp', err, value))
client.exec('ls', (err, value) => console.log('exec', err, value))
client.exec('top', { pty: true }, (err, value) => console.log('exec', err, value))
