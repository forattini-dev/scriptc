'use strict';
// @protobufjs/codegen: `Codegen.toString = toString` gives the builder
// function its own toString, which shadows Function.prototype.toString.
function codegen(params, name) {
  var body = [];
  function Codegen(line) {
    body.push(line);
    return Codegen;
  }
  function toString(override) {
    return 'function ' + (override || name || '') + '(' + params.join(',') + '){\n  ' + body.join('\n  ') + '\n}';
  }
  Codegen.toString = toString;
  return Codegen;
}
var gen = codegen(['a', 'b'], 'add');
gen('var c = a + b')('return c');
console.log(gen.toString());
console.log(gen.toString('sum').split('\n')[0], String(gen).length, ('' + gen).split('\n').length);
console.log(Object.keys(gen).join(','), typeof gen.toString);
