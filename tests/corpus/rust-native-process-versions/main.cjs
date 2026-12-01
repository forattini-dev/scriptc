'use strict';
// pino and sonic-boom gate features on `process.versions.node`; other
// component versions refuse natively (JSR1031).
const [nodeMajor] = process.versions.node.split('.').map((v) => Number(v));
const [major, minor] = (process.versions.node || '0.0').split('.').map(Number);
console.log(nodeMajor >= 18, major === nodeMajor, Number.isInteger(minor), 'v' + process.versions.node === process.version);
if (process.argv[2] === 'v8') {
  const versions = process.versions;
  console.log(String(versions.v8));
}
