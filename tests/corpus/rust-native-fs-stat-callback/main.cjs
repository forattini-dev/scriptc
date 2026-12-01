'use strict';
// isexe (Windows): `fs.stat(path, (er, stat) => cb(er, er ? false : checkStat(stat)))`.
var fs = require('fs');
var path = require('path');
var os = require('os');
function checkStat(stat, file) {
  if (!stat.isSymbolicLink() && !stat.isFile()) return false;
  return /\.(cmd|exe)$/i.test(file);
}
function isexe(file, cb) {
  fs.stat(file, function (er, stat) {
    cb(er, er ? false : checkStat(stat, file));
  });
}
var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'js-rust-isexe-'));
var exe = path.join(dir, 'tool.cmd');
fs.writeFileSync(exe, '@echo off\n');
isexe(exe, function (er, is) {
  console.log('tool', er, is);
  isexe(path.join(dir, 'missing.exe'), function (er2, is2) {
    console.log('missing', er2 && er2.code, is2);
    fs.lstat(dir, function (er3, stat) {
      console.log('dir', er3, stat.isDirectory(), stat.isFile());
      fs.unlinkSync(exe);
      fs.rmdirSync(dir);
    });
  });
});
console.log('scheduled');
