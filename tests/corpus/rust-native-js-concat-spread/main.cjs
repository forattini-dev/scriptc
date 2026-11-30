'use strict';
// grpc-js's channelz parses IPv6 chunks with `[].concat(...bytePairs)`.
function parseIPv6Section(section) {
  const value = parseInt(section, 16);
  return [(value / 256) | 0, value % 256];
}
function parseIPv6Chunk(addressChunk) {
  const bytePairs = addressChunk.split(':').map((section) => parseIPv6Section(section));
  const result = [];
  return result.concat(...bytePairs);
}
console.log(parseIPv6Chunk('2001:db8:1').join(','), [0].concat(...[[1, 2], 3, [[4]]]).length);
const nested = [['a'], ['b', 'c']];
console.log(['x'].concat(...nested, 'y').join('|'), [].concat(...[]).length);
