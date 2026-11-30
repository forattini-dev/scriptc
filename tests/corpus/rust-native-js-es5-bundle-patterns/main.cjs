'use strict'
// ES5 bundle patterns from esprima's webpack build: the module-cache
// bootstrap, prototype replacement from TypeScript's `__extends`, and
// `Array.prototype.slice.call(arguments, 1)`.
var bundle = (function (modules) {
  var installedModules = {}
  function __webpack_require__(moduleId) {
    if (installedModules[moduleId])
      return installedModules[moduleId].exports
    var module = installedModules[moduleId] = { exports: {}, id: moduleId, loaded: false }
    modules[moduleId].call(module.exports, module, module.exports, __webpack_require__)
    module.loaded = true
    return module.exports
  }
  return __webpack_require__(0)
})([
  function (module, exports, __webpack_require__) {
    var helper = __webpack_require__(1)
    exports.value = helper.twice(21)
    exports.again = __webpack_require__(1) === helper
  },
  function (module, exports) {
    exports.twice = function (n) { return n * 2 }
  },
])
console.log(bundle.value, bundle.again)
function inherit(d, b) {
  function __() { this.constructor = d }
  d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __())
}
function Node() {}
Node.prototype.kind = function () { return 'node:' + this.type }
function Identifier(name) { this.type = 'Identifier'; this.name = name }
inherit(Identifier, Node)
Identifier.prototype.describe = function () { return this.kind() + '/' + this.name }
var id = new Identifier('x')
console.log(id.describe(), id instanceof Identifier, id instanceof Node, id.constructor === Identifier)
function format(messageFormat) {
  var args = Array.prototype.slice.call(arguments, 1)
  return messageFormat.replace(/%(\d)/g, function (whole, idx) { return args[idx] })
}
console.log(format('Unexpected token %0 at %1', 'if', 12))
var template = JSON.parse('"%0 and %1"')
console.log(template.replace(/%(\d)/g, function (whole, idx, offset) { return '[' + idx + '@' + offset + ']' }), template.replace('%0', 'first'), template.replace(/%\d/, 'x'), template.replace('and', function (m, at) { return m.toUpperCase() + at }))
