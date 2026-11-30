'use strict'
const { runtimeFeatures } = require('./features.cjs')
module.exports = () => runtimeFeatures.has('zstd')
