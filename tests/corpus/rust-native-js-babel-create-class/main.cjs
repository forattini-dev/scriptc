'use strict'
// Babel's class helpers as shipped in readable-stream's buffer_list.js:
// computed descriptors from `_defineProperties` and an attribute-only
// `Object.defineProperty(Constructor, "prototype", { writable: false })`.
function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } }
function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); Object.defineProperty(Constructor, "prototype", { writable: false }); return Constructor; }
var BufferList = /*#__PURE__*/function () {
  function BufferList() {
    this.head = null
    this.length = 0
  }
  _createClass(BufferList, [{
    key: "push",
    value: function push(v) {
      var entry = { data: v, next: null }
      if (this.length > 0) this.tail.next = entry; else this.head = entry
      this.tail = entry
      ++this.length
    }
  }, {
    key: "join",
    value: function join(s) {
      if (this.length === 0) return ''
      var p = this.head
      var ret = '' + p.data
      while (p = p.next) ret += s + p.data
      return ret
    }
  }], [{
    key: "create",
    value: function create() { return new BufferList() }
  }])
  return BufferList
}()
const list = BufferList.create()
list.push('a')
list.push('b')
console.log(list.join(','), list.length, Object.keys(BufferList.prototype).length, Object.getOwnPropertyDescriptor(BufferList, 'prototype').writable)
function describe(fn) { return [typeof fn.prototype, fn.prototype === undefined, fn.prototype ? Object.keys(fn.prototype).length : -1].join('/') }
const arrow = () => 1
const expression = function () { return 2 }
async function later() { return 3 }
console.log(describe(arrow), describe(expression), describe(later), expression.prototype.constructor === expression)
