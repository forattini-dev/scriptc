'use strict';
// node:http2 is not ported natively (maintainer decision 2026-11-29):
// grpc-js's transport compiles, and `http2.connect` throws JSR1031 when it
// runs (`node main.cjs connect`). Module loading and other code still work.
const http2 = require('http2');
const target = 'http://127.0.0.1:1';
console.log('loaded', typeof http2, target.startsWith('http'));
if (process.argv[2] === 'connect') {
  try {
    const session = http2.connect(target, { settings: { enablePush: false } });
    console.log(typeof session);
    session.destroy();
  } catch (error) {
    console.log(error.code, error.message);
  }
}
