'use strict'
// ssh2's server CHANNEL_OPEN: one `let accept;` slot assigned block-bodied
// closures with different results, depending on the channel type.
class Session { constructor(id) { this.kind = 'session'; this.id = id } }
class Tunnel { constructor(port) { this.kind = 'tunnel'; this.port = port } }
function open(type) {
  let replied = false
  let accept
  switch (type) {
    case 'session':
      accept = () => {
        if (replied) return
        replied = true
        return new Session(1)
      }
      break
    case 'direct-tcpip':
      accept = () => {
        if (replied) return
        replied = true
        return new Tunnel(22)
      }
      break
  }
  if (!accept) return 'rejected'
  const first = accept()
  const second = accept()
  return `${first.kind}:${first.id ?? first.port}:${second}`
}
console.log(open('session'), open('direct-tcpip'), open('x11'))
