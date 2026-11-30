'use strict';
// util.deprecate (grpc-js's compiled method decorators): the wrapper keeps
// `this`, arguments and arity; the first call per code warns on the next tick.
const util = require('util');
function target(a, b) {
  return [this && this.tag, a + b];
}
const wrapped = util.deprecate(target, 'target() is deprecated', 'DEP_SC1');
const other = util.deprecate(() => 'x', 'other is deprecated', 'DEP_SC1');
const plain = util.deprecate(() => 'y', 'plain is deprecated');
console.log(typeof wrapped, wrapped.name);
console.log(JSON.stringify(wrapped.call({ tag: 't' }, 1, 2)), wrapped(3, 4)[1], other(), plain(), plain());
try {
  util.deprecate('nope', 'bad');
} catch (error) {
  console.log(error.name, error.message, error.code);
}
console.log('sync end');
