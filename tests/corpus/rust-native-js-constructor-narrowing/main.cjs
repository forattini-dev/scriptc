'use strict'
// ssh2's server CHANNEL_REQUEST: a channel looked up from an erased table is
// narrowed by `session.constructor !== Session`, then its fields are written
// inside a closure.
class Session { constructor(id) { this.id = id; this._channel = undefined; this.subtype = undefined } }
class Channel { constructor(name) { this.name = name; this.subtype = undefined } }
const channels = {}
channels[0] = new Session(0)
channels[1] = new Channel('plain')
function request(recipient, type) {
  const session = channels[recipient]
  if (typeof session !== 'object' || session === null) return 'missing'
  if (session.constructor !== Session) return 'not a session'
  const accept = () => {
    if (session._channel) return 'already open'
    const channel = new Channel(type)
    channel.subtype = session.subtype = type
    session._channel = channel
    return channel.name
  }
  return accept()
}
console.log(request(0, 'shell'), request(0, 'exec'), request(1, 'shell'), request(7, 'shell'))
console.log(channels[0]._channel.name, channels[0].subtype)
