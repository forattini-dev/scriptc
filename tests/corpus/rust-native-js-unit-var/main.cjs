'use strict'
// Unit-typed JavaScript bindings (typedarray's `var undefined = (void 0)`,
// a `var x = null` reassigned later) keep a dynamic slot.
var undefined = (void 0); // Paranoia
var cache = null;
function lookup(key) {
  if (cache === null) cache = {};
  if (cache[key] === undefined) cache[key] = key.length;
  return cache[key];
}
console.log(typeof undefined, undefined === void 0, lookup('abc'), lookup('abc'), typeof cache);
var later = undefined;
later = 'assigned';
console.log(later);
