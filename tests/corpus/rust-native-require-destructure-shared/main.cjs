'use strict'
// Two CommonJS modules destructuring the same names from the same native
// modules (ssh2's protocol files all do `const { createDecipheriv, ... } =
// require('crypto')`): each module keeps its own bindings.
const b = require('./b.cjs')
const a = require('./a.cjs')
console.log(a.digest('x'), b.digest('x'))
console.log(a.size(), b.size(), a.agent(), b.agent(), a.where(), b.where())
console.log(a.table(), b.table())
