'use strict'
// undici's api-request: `const { Readable } = require('./readable')`, where
// readable.js exports `{ Readable: BodyReadable }`.
const { Readable } = require('./body.cjs')
function respond (method, length) {
  return new Readable({
    contentType: 'application/json',
    contentLength: method !== 'HEAD' && length ? Number(length) : null
  })
}
const get = respond('GET', '12')
const head = respond('HEAD', '12')
console.log(get.length, get.contentType, head.length)
