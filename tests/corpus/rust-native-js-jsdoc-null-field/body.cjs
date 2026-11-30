'use strict'
class Body {
  /**
   * @param {object} opts
   * @param {string} [opts.contentType]
   * @param {number} [opts.contentLength]
   */
  constructor ({ contentType = '', contentLength }) {
    this.contentType = contentType
    this.length = Number.isFinite(contentLength) ? contentLength : null
  }
}
module.exports = { Readable: Body }
