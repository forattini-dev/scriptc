'use strict'
// process.hrtime() / process.hrtime(prev): shape and monotonic difference
// (ssh2's server debug prefix `process.hrtime().join('.')`), plus Node's
// argument validation errors.
const start = process.hrtime()
console.log(Array.isArray(start), start.length, typeof start[0], Number.isInteger(start[1]), start[1] < 1e9)
console.log(/^\d+\.\d+$/.test(process.hrtime().join('.')))
let spin = 0
for (let i = 0; i < 100000; i++) spin += i
const diff = process.hrtime(start)
console.log(diff.length, diff[0] >= 0, diff[1] >= 0 && diff[1] < 1e9, diff[0] * 1e9 + diff[1] > 0, spin > 0)
for (const bad of ['x', [1, 2, 3], 7]) {
  try {
    process.hrtime(bad)
  } catch (error) {
    console.log(error.code, error.message)
  }
}
