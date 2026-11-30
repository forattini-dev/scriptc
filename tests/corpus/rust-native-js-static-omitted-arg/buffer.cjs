'use strict';
class SmartBuffer {
  /**
   * @param options { { buff: Buffer, encoding?: string } }
   */
  constructor(options) {
    this.buff = options.buff;
    this.encoding = options.encoding === undefined ? 'utf8' : options.encoding;
  }
  /**
   * @param buff { Buffer } The Buffer to wrap.
   * @param encoding { String } The BufferEncoding to use for strings.
   * @return { SmartBuffer }
   */
  static fromBuffer(buff, encoding) {
    return new this({ buff: buff, encoding: encoding });
  }
  /**
   * @param length { Number }
   * @param fill { Number }
   */
  pad(length, fill) {
    return fill === undefined ? `pad(${length})` : `pad(${length}, ${fill})`;
  }
  toString() {
    return this.buff.toString(this.encoding);
  }
}
exports.SmartBuffer = SmartBuffer;
