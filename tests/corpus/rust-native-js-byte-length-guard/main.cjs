'use strict'
// ssh2's Protocol.channelOpenFail: a description defaulted by a typeof guard
// before its UTF-8 byte length sizes the packet.
class Protocol {
  channelOpenFail(remote, reason, desc) {
    if (typeof desc !== 'string')
      desc = ''
    const descLen = Buffer.byteLength(desc)
    return `${remote}/${reason}/${descLen}`
  }
}
const proto = new Protocol()
console.log(proto.channelOpenFail(1, 2), proto.channelOpenFail(3, 4, 'canal é'), proto.channelOpenFail(5, 6, ''))
