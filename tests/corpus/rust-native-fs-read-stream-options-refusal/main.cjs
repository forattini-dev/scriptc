'use strict';
// ssh2-sftp-client uploads with `fs.createReadStream(lPath, opts.readStreamOptions)`.
// The one-argument chunk snapshot is ported for `for await`; the options
// overload (Node's Readable state machine) throws JSR1031 when it runs
// (`node main.cjs options`).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const file = path.join(os.tmpdir(), `js-rust-read-stream-${process.pid}.txt`);
fs.writeFileSync(file, 'alpha beta gamma');
async function readAll() {
  let text = '';
  for await (const chunk of fs.createReadStream(file)) {
    text += chunk.toString();
  }
  return text;
}
function upload(options) {
  try {
    const reader = fs.createReadStream(file, options);
    return typeof reader.pipe;
  } catch (error) {
    return `${error.code} ${error.message}`;
  }
}
// Read buffers stay Buffers through erased values (utf8 toString, isBuffer).
const erased = [fs.readFileSync(file)][0];
console.log('sync', erased.toString(), Buffer.isBuffer(erased));
readAll().then((text) => {
  console.log('read', text.length, text.split(' ')[1]);
  if (process.argv[2] === 'options') {
    console.log(upload({ highWaterMark: 4 }));
  }
  fs.unlinkSync(file);
});
