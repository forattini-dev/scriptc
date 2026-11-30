'use strict';
// protobufjs's @protobufjs/codegen compiles generated source with Function.
// Without a JavaScript engine the call refuses (`node main.cjs codegen`);
// arguments are still evaluated first.
function codegen(source, scope) {
  if (scope) {
    var keys = Object.keys(scope);
    return Function.apply(null, keys.concat([source])).apply(null, keys.map(function (k) { return scope[k]; }));
  }
  return Function(source)();
}
console.log(typeof Function, 'ready');
if (process.argv[2] === 'codegen') {
  var attempts = [function () { return codegen('return 1 + 1'); }, function () { return codegen('return a * 2', { a: 4 }); }];
  attempts.forEach(function (attempt) {
    try {
      console.log(attempt());
    } catch (error) {
      console.log(error.name, error.message);
    }
  });
}
