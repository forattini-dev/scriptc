'use strict'
const { createHash, randomBytes } = require('crypto')
const { Agent: HttpAgent } = require('http')
const { join } = require('path')
const { TABLE, LIMIT } = require('./c.cjs')
module.exports = {
  digest: (text) => createHash('md5').update(text).digest('hex'),
  size: () => randomBytes(2).length,
  agent: () => typeof HttpAgent,
  where: () => join('c', 'd'),
  table: () => TABLE.chacha * LIMIT,
}
