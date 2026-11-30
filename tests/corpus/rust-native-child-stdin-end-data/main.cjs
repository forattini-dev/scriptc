'use strict'
// ssh2's Pageant agent: `proc.stdin.end(data)` sends the final Buffer and
// closes stdin; the child's echoed output is read back from stdout.
const { spawn } = require('child_process')
const command = process.platform === 'win32' ? 'cmd.exe' : 'sh'
const args = process.platform === 'win32' ? ['/d', '/c', 'more'] : ['-c', 'cat']
const proc = spawn(command, args)
let output = ''
proc.stdout.on('data', (data) => {
  output += data.toString()
})
proc.on('close', (code) => {
  console.log(JSON.stringify(output.trim()), code)
})
proc.stdin.end(Buffer.from('agent request\n'))
