'use strict'
// `++x[k]` / `x[k]--` on erased receivers. ssh2's AES-GCM ivIncrement carries
// through `++iv[11] >>> 8 && ++iv[10] >>> 8 ...`, relying on the prefix value
// being old + 1 (256) even though the Uint8 element stores 0.
function ivIncrement(iv) {
  // eslint-disable-next-line no-unused-expressions
  ++iv[11] >>> 8
  && ++iv[10] >>> 8
  && ++iv[9] >>> 8
  && ++iv[8] >>> 8
}
const iv = Buffer.from('000000000000000000fffffe', 'hex')
ivIncrement(iv)
console.log(iv.toString('hex'))
ivIncrement(iv)
console.log(iv.toString('hex'))

function bump(target, key) {
  const before = target[key]++
  const after = ++target[key]
  target[key]--
  return [before, after, target[key]].join(',')
}
console.log(bump({ n: 1 }, 'n'), bump([5, 6], 1), bump({}, 'missing'), bump({ s: '7' }, 's'))
function counters(table) {
  for (const word of ['a', 'b', 'a']) table[word] = (table[word] || 0), ++table[word]
  return JSON.stringify(table)
}
console.log(counters({}))
