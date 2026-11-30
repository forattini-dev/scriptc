'use strict';
// protobufjs's Namespace#lookup: `path` is a string or the array split from
// it; `path.slice(1)` / `path.indexOf(...)` dispatch on the live value.
/**
 * @param {string|string[]} path
 * @returns {string}
 */
function lookup(path) {
  if (typeof path === 'string' && path.length) {
    if (path === '.') return 'root';
    path = path.split('.');
  }
  var flat = path.join('.');
  if (path[0] === '') return 'abs:' + lookup(path.slice(1));
  return flat + '#' + path.length + '#' + path.indexOf('b');
}
/** @param {string|string[]} value */
function head(value) {
  return value.slice(0, 2);
}
console.log(lookup('a.b.c'), lookup('.x.b'), lookup('.'), lookup(['q', 'b']));
console.log(String(head('protobuf')), head(['p', 'r', 'o']).join('+'));
/** @param {string|Record<string, any>} rule */
function normalize(rule) {
  return rule.toString().toLowerCase();
}
console.log(normalize('Repeated'), normalize({ toString: function () { return 'OPTIONAL'; } }));
