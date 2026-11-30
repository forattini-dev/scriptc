'use strict'
// ssh2's SFTP readFile: `if (encoding && !Buffer.isEncoding(encoding))`.
const names = ['utf8', 'UTF-8', 'hex', 'Base64', 'base64url', 'latin1', 'binary', 'ucs2', 'utf16le', 'ascii', 'utf-16le', 'ucs-2', '', 'utf32', 'buffer']
console.log(names.map((name) => `${name}:${Buffer.isEncoding(name)}`).join(' '))
const options = {}
options.encoding = 'hex'
console.log(Buffer.isEncoding(options.encoding), Buffer.isEncoding(42), Buffer.isEncoding(undefined), Buffer.isEncoding(null))
