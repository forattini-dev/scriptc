'use strict';
// @protobufjs/float chooses its implementation with typed-array probes.
var kinds = [typeof Float32Array, typeof Float64Array, typeof Int32Array, typeof Uint16Array, typeof DataView, typeof BigInt64Array];
console.log(kinds.join(','), typeof Float32Array !== 'undefined', typeof Uint8ClampedArray === 'function');
if (typeof Float64Array !== 'undefined') {
  var f64 = new Float64Array([-0]);
  var bytes = new Uint8Array(f64.buffer);
  console.log(bytes[7], bytes.length);
}
