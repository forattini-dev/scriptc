'use strict'
// undici's api-request passes `contentLength: ... ? Number(n) : null` to a
// constructor whose JSDoc declares `[opts.contentLength]` as a number.
class Body {
  /**
   * @param {object} opts
   * @param {(this: Body) => void} opts.resume
   * @param {string} [opts.contentType]
   * @param {number} [opts.contentLength]
   * @param {number} [opts.highWaterMark]
   */
  constructor ({ resume, contentType = '', contentLength, highWaterMark = 64 * 1024 }) {
    this.resume = resume
    this.contentType = contentType
    this.contentLength = Number.isFinite(contentLength) ? contentLength : null
    this.highWaterMark = highWaterMark
  }
}
function open (method, headers) {
  const contentType = headers['content-type']
  const contentLength = headers['content-length']
  const resume = () => 'resumed'
  return new Body({
    resume,
    contentType,
    contentLength: method !== 'HEAD' && contentLength ? Number(contentLength) : null,
    highWaterMark: headers.hwm
  })
}
const sized = open('GET', { 'content-type': 'text/plain', 'content-length': '42' })
const head = open('HEAD', { 'content-length': '42', hwm: 16 })
console.log(sized.contentLength, sized.contentType, sized.highWaterMark, sized.resume())
console.log(head.contentLength, JSON.stringify(head.contentType), head.highWaterMark)
