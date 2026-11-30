'use strict'
// ssh2's server subsystem request: `let instance;` holds either an SFTP
// stream or a plain Channel. The two classes share a shape, so the checker
// folds them into one; natively they stay distinct.
class Channel {
  constructor(name) { this.name = name; this.subtype = undefined }
  describe() { return `channel:${this.name}:${this.subtype}` }
}
class SFTP {
  constructor(name) { this.name = name; this.subtype = undefined }
  describe() { return `sftp:${this.name}` }
}
function subsystem(data) {
  let instance
  if (data === 'sftp') {
    instance = new SFTP(data)
  } else {
    instance = new Channel(data)
    instance.subtype = `subsystem:${data}`
  }
  return [instance.describe(), instance instanceof SFTP, instance.constructor.name]
}
console.log(subsystem('sftp').join(' '), '|', subsystem('netconf').join(' '))
