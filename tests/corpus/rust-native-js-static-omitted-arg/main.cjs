'use strict';
// socks calls smart-buffer's JavaScript `static fromBuffer(buff, encoding)`
// with only the buffer: the omitted trailing parameter is undefined.
const smart_buffer_1 = require('./buffer.cjs');
const data = Buffer.from('68656c6c6f', 'hex');
const plain = smart_buffer_1.SmartBuffer.fromBuffer(data);
const hex = smart_buffer_1.SmartBuffer.fromBuffer(data, 'hex');
console.log(plain.encoding, plain.toString(), hex.encoding, hex.toString());
console.log(plain.pad(2), plain.pad(2, 0));
