'use strict'
// ssh2's agent.js reads a Cygwin socket file with callback-style fs.readFile.
const { readFile } = require('fs')
const path = require('path')
const socketPath = path.join(__dirname, 'socket.txt')
readFile(socketPath, function readCygsocket(err, data) {
  console.log(err === null, Buffer.isBuffer(data), data.length, /^!<socket >(\d+) s/.exec(data.toString('ascii'))[1])
  readFile(socketPath, 'utf8', (err2, text) => {
    console.log(err2 === null, typeof text, text.trim().split(' ').length)
    readFile(socketPath, { encoding: 'hex', flag: 'r' }, (err3, hex) => {
      console.log(err3 === null, hex.slice(0, 8))
      readFile(path.join(__dirname, 'missing.txt'), (err4, none) => {
        console.log(String(err4.code), none === undefined)
      })
    })
  })
})
console.log('queued')
