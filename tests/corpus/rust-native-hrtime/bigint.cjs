'use strict';
// pino's lib/time.js: `process.hrtime.bigint()` at load and per log line.
const startHrTime = process.hrtime.bigint();
let spin = 0;
for (let i = 0; i < 100000; i++) spin += i;
const elapsedNs = process.hrtime.bigint() - startHrTime;
console.log(typeof startHrTime, typeof elapsedNs, elapsedNs >= 0n, startHrTime > 0n, spin > 0);
const microseconds = Number(elapsedNs / 1000n);
console.log(Number.isInteger(microseconds), microseconds >= 0);
