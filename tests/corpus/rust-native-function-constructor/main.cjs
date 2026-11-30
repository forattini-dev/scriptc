'use strict'
// JavaScript constructor functions (bcrypt-pbkdf's `var Blowfish = function ()
// { this.S = [...]; this.P = new Uint32Array([...]) }`) constructed inside
// another function, with prototype methods and instanceof.
function Decl() { this.n = 1 }
Decl.prototype.inc = function (by) { this.n += by; return this.n }
var Expr = function () { this.P = new Uint32Array([1, 2, 3]); this.S = [new Uint32Array(2)] }
Expr.prototype.sum = function () { return this.P[0] + this.P[1] + this.P[2] + this.S[0].length }
var Other = function () { this.k = 'other' }
function use() {
  var d = new Decl()
  var e = new Expr()
  var o = new Other()
  return [d.inc(2), e.sum(), e instanceof Expr, d instanceof Decl, e instanceof Decl, o instanceof Expr, ({}) instanceof Expr].join(',')
}
console.log(use())
function twice() {
  var a = new Expr()
  var b = new Expr()
  a.P[0] = 10
  return [a.sum(), b.sum(), a.S[0] === b.S[0]].join(',')
}
console.log(twice())
