'use strict'
// Feature probes that call a `new Function(...)` result under try/catch
// (ssh2's node-fs-compat.js). A no-engine binary cannot compile source text,
// so the constructor throws and the probe takes its fallback.
const MAX_32BIT_BIGINT = (() => {
  try {
    return new Function('return 2n ** 32n')()
  } catch {}
})()
console.log(typeof MAX_32BIT_BIGINT === 'bigint' || MAX_32BIT_BIGINT === undefined)
let jit = true
try {
  (new Function('a', 'b', 'return a + b'))(1, 2)
} catch (error) {
  jit = false
}
console.log(typeof jit)
