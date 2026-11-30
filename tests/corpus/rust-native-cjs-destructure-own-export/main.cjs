'use strict'
const { runtimeFeatures } = require('./features.cjs')
const zstd = require('./other.cjs')
runtimeFeatures.set('zstd', false)
console.log(runtimeFeatures.has('zstd'), runtimeFeatures.has('crypto'), runtimeFeatures.has('ab'))
console.log(zstd(), runtimeFeatures === require('./features.cjs').default)
