'use strict'
// ssh2's SFTP attrsToBytes: `const { types: { isDate } } = require('util')`
// distinguishes Date timestamps from numeric seconds.
const { inherits, types: { isDate, isRegExp } } = require('util')
function toUnixTimestamp(time) {
  if (typeof time === 'number' && time === time) return time
  if (isDate(time)) return parseInt(time.getTime() / 1000, 10)
  throw new Error(`Cannot parse time: ${time}`)
}
const attrs = { atime: new Date(Date.UTC(2024, 0, 2)), mtime: 1700000000 }
console.log(typeof inherits, isDate(attrs.atime), isDate(attrs.mtime), isDate('2024-01-02'), isDate(null))
console.log(toUnixTimestamp(attrs.atime), toUnixTimestamp(attrs.mtime), isRegExp(/x/), isRegExp('x'))
try {
  toUnixTimestamp('soon')
} catch (error) {
  console.log(error.message)
}
