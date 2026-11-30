'use strict';
// @protobufjs/base64 builds its tables with nested element assignments used
// as values: `s64[b64[i] = code] = i++` over `new Array(n)` holes.
var b64 = new Array(64);
var s64 = new Array(123);
for (var i = 0; i < 64;)
  s64[b64[i] = i < 26 ? i + 65 : i < 52 ? i + 71 : i < 62 ? i - 4 : i - 59 | 43] = i++;
console.log(b64.length, s64.length, b64[0], b64[25], b64[26], b64[62], b64[63]);
console.log(s64[65], s64[97], s64[48], s64[43], s64[47], s64[0], s64[0] === undefined);
var chunk = [];
var k = 0;
chunk[k++] = b64[1];
chunk[k++] = (chunk[k] = 7) + 1;
console.log(chunk.length, chunk.join(','), k);
