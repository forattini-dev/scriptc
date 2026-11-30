'use strict'
// The typedarray polyfill snapshots Math members as values.
var LN2 = Math.LN2,
    abs = Math.abs,
    floor = Math.floor,
    log = Math.log,
    min = Math.min,
    pow = Math.pow,
    round = Math.round
console.log(LN2.toFixed(6), abs(-3), floor(2.7), log(1), min(4, 2, 9), min(), pow(2, 10), round(2.5), round(-2.5))
var max = Math.max, atan2 = Math.atan2, imul = Math.imul
console.log(max(1, 7, 3), atan2(1, 1).toFixed(4), imul(3, 4), [3, 1, 2].map(abs).join(','))
