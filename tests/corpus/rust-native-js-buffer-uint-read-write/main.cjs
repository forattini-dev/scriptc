'use strict';
// grpc-js frames messages with writeUInt8(compressed, 0) and
// writeUInt32BE(length, 1), and parses them back with readUInt8/readUInt32BE.
// Typed Buffers lower statically; an unannotated parameter reaches the same
// operations through the erased path.
function frame(message) {
  const output = Buffer.allocUnsafe(message.byteLength + 5);
  output.writeUInt8(0, 0);
  output.writeUInt32BE(message.byteLength, 1);
  message.copy(output, 5);
  return output;
}
function parse(input) {
  return [input.readUInt8(0), input.readUInt32BE(1), input.subarray(5).toString()];
}
function erasedWrite(target, value, offset) {
  return target.writeUInt8(value, offset);
}
const framed = frame(Buffer.from('hello grpc'));
console.log(framed.toString('hex'), JSON.stringify(parse(framed)));

const small = Buffer.alloc(4);
console.log(small.writeUInt8(255), small.writeUInt8(7.9, 1), small.writeUInt8(NaN, 2), small.writeUInt16BE(0xabcd, 2));
console.log(small.toString('hex'), small.readUInt8(), small.readUInt8(3), small.readUInt16BE(1), small.readUIntBE(0, 3));
console.log(erasedWrite(small, 1, 3), erasedWrite(small, undefined, 0), small.toString('hex'));
const wide = Buffer.alloc(6);
console.log(wide.writeUIntBE(2 ** 40 + 5, 0, 6), wide.readUIntBE(0, 6), wide.toString('hex'));

function attempt(label, run) {
  try {
    console.log(label, run());
  } catch (error) {
    console.log(label, error.name, error.code, error.message);
  }
}
attempt('u8 value', () => small.writeUInt8(256, 0));
attempt('u8 negative', () => small.writeUInt8(-1, 0));
attempt('u8 offset', () => small.writeUInt8(1, 4));
attempt('u8 fraction offset', () => small.writeUInt8(1, 1.5));
attempt('u32 value', () => small.writeUInt32BE(2 ** 32, 0));
attempt('u32 offset', () => small.writeUInt32BE(1, 1));
attempt('u32 empty', () => Buffer.alloc(2).writeUInt32BE(1, 0));
attempt('u48 value', () => wide.writeUIntBE(2 ** 48, 0, 6));
attempt('byteLength', () => wide.writeUIntBE(1, 0, 7));
attempt('read u8', () => small.readUInt8(4));
attempt('read u32', () => small.readUInt32BE(2));
attempt('erased value', () => erasedWrite(small, 300, 0));
attempt('erased offset', () => erasedWrite(small, 1, -1));
