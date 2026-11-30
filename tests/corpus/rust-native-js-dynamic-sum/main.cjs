'use strict'
// ssh2's kex.js: a numeric accumulator summed with lengths read from
// erased JavaScript objects (`totalSize += 4 + entry.buffer.length`).
function measure(list) {
  let totalSize = 0
  const base = {}
  for (const key of Object.keys(list)) {
    const val = list[key]
    const entry = {}
    if (Buffer.isBuffer(val)) {
      entry.buffer = val
      totalSize += 4 + val.length
    } else {
      entry.array = val
      entry.buffer = Buffer.from(val.join(','))
      totalSize += 4 + entry.buffer.length
    }
    base[key] = entry
  }
  let flags = 0
  flags += base.cipher.array.includes('aes128-ctr')
  return [totalSize, flags, Object.keys(base).join(',')]
}
const options = {}
options.kex = Buffer.from('curve25519-sha256')
options.cipher = ['aes128-ctr', 'aes256-gcm']
console.log(measure(options).join(' '))
