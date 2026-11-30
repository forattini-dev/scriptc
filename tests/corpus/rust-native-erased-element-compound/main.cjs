'use strict'
// Compound assignment on elements of erased receivers (tweetnacl's poly1305
// finish over Uint16Array scratch space and `this.h` state).
function Poly(seed) {
  this.h = new Uint16Array(10)
  for (let i = 0; i < 10; i++) this.h[i] = seed[i]
}
function list(view) {
  let out = ''
  for (let i = 0; i < view.length; i++) out += (i ? ',' : '') + view[i]
  return out
}
Poly.prototype.finish = function () {
  var g = new Uint16Array(10)
  var c, i
  c = this.h[1] >>> 13
  this.h[1] &= 0x1fff
  for (let i = 2; i < 10; i++) {
    this.h[i] += c
    c = this.h[i] >>> 13
    this.h[i] &= 0x1fff
  }
  g[0] = this.h[0] + 5
  c = g[0] >>> 13
  g[0] &= 0x1fff
  for (i = 1; i < 10; i++) {
    g[i] = this.h[i] + c
    c = g[i] >>> 13
    g[i] &= 0x1fff
  }
  g[9] -= (1 << 13)
  let mask = (c ^ 1) - 1
  for (let i = 0; i < 10; i++) g[i] &= mask
  return [list(this.h), list(g), mask]
}
const p = new Poly([65535, 40000, 8191, 8192, 1, 2, 3, 4, 5, 6])
console.log(p.finish().join(' | '))
const counters = JSON.parse('{"a":1,"b":2}')
counters['a'] += 10
counters.b *= 3
const key = 'a'
counters[key] <<= 1
console.log(counters.a, counters.b)
// tweetnacl's ts64: element writes through erased parameters with a numeric
// index (ToPropertyKey of a number addresses the typed-array element).
function ts64(x, i, h, l) {
  x[i] = (h >> 24) & 0xff
  x[i + 1] = (h >> 16) & 0xff
  x[i + 2] = (h >> 8) & 0xff
  x[i + 3] = h & 0xff
  x[i + 4] = (l >> 24) & 0xff
  x[i + 5] = (l >> 16) & 0xff
  x[i + 6] = (l >> 8) & 0xff
  x[i + 7] = l & 0xff
}
const out = new Uint8Array(10)
ts64(out, 1, 0x01020304, 0x05060708)
const plain = {}
ts64(plain, 0, 1, 2)
console.log(list(out), Object.keys(plain).join(','), plain[7])
