'use strict';
// Buffer.alloc(size, fill[, encoding]) (grpc-js's channelz pads IPv6 bytes).
function ipv6Bytes(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  const middleBuffer = Buffer.alloc(16 - leftBuffer.length - rightBuffer.length, 0);
  return Buffer.concat([leftBuffer, middleBuffer, rightBuffer]);
}
console.log(ipv6Bytes([0x20, 0x01, 0x0d, 0xb8], [0, 1]).toString('hex'));
console.log(Buffer.alloc(5, 'ab').toString(), Buffer.alloc(4, 0xff).toString('hex'), Buffer.alloc(6, 'aGk=', 'base64').toString());
console.log(Buffer.alloc(3, Buffer.from([1, 2])).toString('hex'), Buffer.alloc(0, 7).length);
try {
  Buffer.alloc(-1, 0);
} catch (error) {
  console.log(error.name, error.code);
}
