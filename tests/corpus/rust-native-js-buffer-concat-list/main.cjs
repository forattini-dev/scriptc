'use strict'
// ssh2's SFTP readFile: chunks collected in a JavaScript list, then joined
// with `Buffer.concat(buffers, pos)`; plus Node's argument errors.
function collect(chunks, limit) {
  let buffers
  let pos = 0
  for (const chunk of chunks) {
    if (!buffers) buffers = []
    buffers.push(chunk)
    pos += chunk.length
  }
  return Buffer.concat(buffers, limit === undefined ? pos : limit)
}
console.log(collect([Buffer.from('sf'), Buffer.from('tp'), new Uint8Array([33])]).toString())
console.log(collect([Buffer.from('abcdef')], 3).toString(), collect([Buffer.from('ab')], 4).toString('hex'))
const lists = [[Buffer.from('a'), 1], 'nope']
for (const list of lists) {
  try {
    const items = []
    items.push(list)
    Buffer.concat(typeof list === 'string' ? JSON.parse('5') : list)
  } catch (error) {
    console.log(error.code, error.message)
  }
}
