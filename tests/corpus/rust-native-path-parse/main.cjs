'use strict';
// ssh2-sftp-client's recursive mkdir walks up with `parse(rPath).dir`.
// path.parse follows Node's posix and win32 algorithms; the host `path`
// selects one of them. Win32 cases spell separators with `S` to keep the
// source free of escape sequences.
const path = require('node:path');
const { parse } = require('node:path');

const S = String.fromCharCode(92);
const posixCases = [
  '', '/', '//', 'file', '/home/user/dir/file.txt', 'home/user/dir/', './x.tar.gz',
  '.bashrc', '..', '/..', 'a/..', 'a/.', '/a/b/.hidden', 'x.', '/x/y/z..', 'dir//',
  '/home/usér/fïle.mdx', '////a', 'a.b.c', '...',
];
const win32Cases = [
  '', S, 'C:', 'C:' + S, 'C:/', 'c:file.txt', ['C:', 'Users', 'me', 'doc.txt'].join(S),
  S + S + 'server' + S + 'share', S + S + 'server' + S + 'share' + S,
  [S, 'server', 'share', 'dir', 'f.js'].join(S), '//server/share/x', S + S + 'server',
  S + S + '?' + S + 'C:' + S + 'a.txt', 'dir' + S + 'sub' + S, 'mixed/sep' + S + 'name.ext',
  '..' + S + '..', 'C:' + S + '..', 'x', 'é', S + S + 'a' + S + S + 'b',
];
for (const value of posixCases) {
  console.log('posix', JSON.stringify(value), JSON.stringify(path.posix.parse(value)));
}
for (const value of win32Cases) {
  console.log('win32', JSON.stringify(value), JSON.stringify(path.win32.parse(value)));
}
const host = parse('/srv/data/archive.tar.gz');
console.log(host.dir, host.base, host.ext, host.name, Object.keys(host).join(','));
let dir = '/srv/a/b/c';
const walked = [];
while (dir && dir !== parse(dir).root) {
  walked.push(dir);
  dir = parse(dir).dir;
}
console.log(walked.join(' | '), path.parse('rel/file.md').name);
// The CommonJS namespace selects a flavor for its other methods too.
console.log(path.posix.join('/a', 'b', '..', 'c'), path.win32.dirname(['C:', 'x', 'y'].join(S)), path.posix.isAbsolute('/r'));
