'use strict';
// sonic-boom (pino's destination) opens its file with an erased path and
// mode and a computed flag: `fs.openSync(file, sonic.append ? 'a' : 'w', mode)`,
// then writes Buffers and utf8 strings through the erased descriptor.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function open(sonic, file) {
  const flags = sonic.append ? 'a' : 'w';
  const mode = sonic.mode;
  const fd = fs.openSync(file, flags, mode);
  fs.closeSync(fd);
  return fs.statSync(file).size;
}

const file = path.join(os.tmpdir(), `scriptc-open-dynamic-${process.pid}.log`);
fs.writeFileSync(file, 'previous\n');
console.log('append keeps', open({ append: true }, file));
console.log('write truncates', open({ append: false, mode: 0o644 }, file));
fs.writeFileSync(file, 'again\n');
console.log('append with mode', open({ append: true, mode: 0o600 }, file));
const flag = ['q'][0];
try {
  fs.openSync(file, flag);
} catch (error) {
  console.log('invalid', error.code, error.message);
}
// SonicBoom writes through `this.fd` with Buffers and utf8 strings.
function Sonic(target) {
  this.fd = fs.openSync(target, 'w');
  this._writingBuf = '';
}
Sonic.prototype.flush = function (payload) {
  this._writingBuf = payload;
  return typeof payload === 'string'
    ? fs.writeSync(this.fd, this._writingBuf, 'utf8')
    : fs.writeSync(this.fd, payload);
};
const sonic = new Sonic(file);
console.log('wrote', sonic.flush(Buffer.from('buf\n')), sonic.flush('text \u00e9\n'));
console.log('plain', fs.writeSync(sonic.fd, 'plain\n'));
fs.closeSync(sonic.fd);
console.log('content', JSON.stringify(fs.readFileSync(file, 'utf8')));
fs.unlinkSync(file);
console.log('removed', fs.existsSync(file));
