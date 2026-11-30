'use strict'
const { createHash, randomBytes } = require('crypto')
const { Agent: HttpAgent } = require('http')
const { join } = require('path')
const { TABLE } = require('./c.cjs')
exports.table = function () { return Object.keys(TABLE).join('+') }
exports.digest = function (text) { return createHash('sha1').update(text).digest('hex') }
exports.size = function () { return randomBytes(4).length }
exports.agent = function () { return new HttpAgent() instanceof HttpAgent }
exports.where = function () { return join('a', 'b') }
