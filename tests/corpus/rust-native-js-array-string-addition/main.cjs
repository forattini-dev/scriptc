'use strict';
// protobufjs's lookupType error: `"no such type: " + path`, where path may be
// the array split from a dotted name (Array.prototype.toString joins).
/** @param {string|string[]} path */
function missing(path) {
  return 'no such type: ' + path;
}
var nested = [1, [2, 3], null, undefined, 'x'];
console.log(missing('a.b'), '|', missing(['a', 'b']), '|', missing([]));
console.log('n=' + nested, [] + '', ['solo'] + '!', String([true, 4.5]));
