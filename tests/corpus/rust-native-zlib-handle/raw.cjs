'use strict'
// undici's permessage-deflate builds raw inflate/deflate streams; both share
// Node's internal zlib binding handle class.
const { createInflateRaw, createDeflateRaw, createInflate } = require('node:zlib')
const inflate = createInflateRaw()
const deflate = createDeflateRaw()
const Handle = createInflate()._handle.constructor
console.log(typeof inflate._handle, inflate._handle.constructor === Handle, deflate._handle.constructor === Handle)
console.log(typeof inflate.write, typeof deflate.on, typeof deflate.flush)
