'use strict';
// long.js's Long.fromBigInt splits a BigInt into 32-bit halves with
// BigInt.asIntN; asUintN wraps unsigned.
function fromBigInt(value) {
  var lowBits = Number(BigInt.asIntN(32, value));
  var highBits = Number(BigInt.asIntN(32, value >> BigInt(32)));
  return [lowBits, highBits];
}
console.log(fromBigInt(123456789012345678n).join(','), fromBigInt(-1n).join(','), fromBigInt(2n ** 63n - 1n).join(','));
console.log(String(BigInt.asUintN(8, 257n)), String(BigInt.asUintN(64, -1n)), String(BigInt.asIntN(8, 255n)), String(BigInt.asIntN(0, 5n)));
try {
  BigInt.asIntN(-1, 1n);
} catch (error) {
  console.log(error.name, error.message);
}
