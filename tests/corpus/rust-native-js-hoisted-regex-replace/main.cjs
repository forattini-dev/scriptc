'use strict';
// protobufjs's util.safeProp: regexes in a hoisted `var` list are used as the
// search argument of String.prototype.replace from a function declared later.
var util = {};
util.safeProp = function safeProp(prop) {
  if (!/^[$\w_]+$/.test(prop) || util.isReserved(prop))
    return '["' + prop.replace(safePropBackslashRe, '\\\\').replace(safePropQuoteRe, '\\"') + '"]';
  return '.' + prop;
};
util.isReserved = function isReserved(name) {
  return /^(?:do|if|in|for|new|var|class|delete|default)$/.test(name);
};
var safePropBackslashRe = /\\/g,
  safePropQuoteRe = /"/g;
console.log(util.safeProp('name'), util.safeProp('class'), util.safeProp('a"b\\c'), util.safeProp('x-y'));

// protobufjs's tokenize: a hoisted `var` regex as the split separator.
function commentLines(source) {
  return source.split(setCommentSplitRe).map(function (line) {
    return line.replace(setCommentRe, '').trim();
  });
}
var setCommentRe = /^ *[*/]+ */,
  setCommentSplitRe = /\n/g;
console.log(JSON.stringify(commentLines('/** first\n * second\n */')));
