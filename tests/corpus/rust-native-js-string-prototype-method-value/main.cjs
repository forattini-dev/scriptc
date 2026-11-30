'use strict';
// protobufjs's LongBits.fromHash: `var charCodeAt = String.prototype.charCodeAt`
// then `charCodeAt.call(hash, i)`; extracted prototype methods take `this`.
var charCodeAt = String.prototype.charCodeAt;
var hash = 'ABCDEFGH';
var lo = (charCodeAt.call(hash, 0) | charCodeAt.call(hash, 1) << 8 | charCodeAt.call(hash, 2) << 16 | charCodeAt.call(hash, 3) << 24) >>> 0;
console.log(lo, charCodeAt.call(hash, 7), charCodeAt.call(hash, 99));
var slice = String.prototype.slice;
var toUpper = String.prototype.toUpperCase;
console.log(slice.call('protobuf', 2, 5), toUpper.call('long'), slice.apply('abcdef', [1, 3]));
console.log(String.prototype.indexOf === String.prototype.indexOf, typeof charCodeAt, String.prototype.padStart.call('7', 3, '0'));
