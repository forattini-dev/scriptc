'use strict'
// ssh2-sftp-client's localExists: `fs.statSync(path, { throwIfNoEntry: false })`.
const fs = require('fs')
const path = require('path')
function localExists(filePath) {
  const stats = fs.statSync(filePath, { throwIfNoEntry: false })
  if (!stats) return false
  if (stats.isDirectory()) return 'd'
  if (stats.isFile()) return '-'
  return 'other'
}
console.log(localExists(__filename), localExists(__dirname), localExists(path.join(__dirname, 'missing.txt')))
const linked = fs.lstatSync(path.join(__dirname, 'nope'), { throwIfNoEntry: false })
const present = fs.statSync(__filename, { throwIfNoEntry: false })
console.log(linked === undefined, present ? typeof present.size : 'missing')
