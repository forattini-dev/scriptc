'use strict'
// util.inherits between ordinary function constructors (ES5 inheritance).
const { inherits } = require('util')
function Base(name) { this.name = name }
Base.prototype.hello = function () { return 'hello ' + this.name }
function Child(name, extra) {
  Base.call(this, name)
  this.extra = extra
}
inherits(Child, Base)
Child.prototype.both = function () { return this.hello() + ' ' + this.extra }
const child = new Child('ssh', 2)
console.log(child.both(), child instanceof Child, child instanceof Base, Child.super_ === Base)
function attempt(run) {
  try {
    run()
  } catch (error) {
    console.log(error.code, error.message)
  }
}
attempt(() => inherits(undefined, Base))
attempt(() => inherits(Child, null))
attempt(() => inherits(Child, {}))
