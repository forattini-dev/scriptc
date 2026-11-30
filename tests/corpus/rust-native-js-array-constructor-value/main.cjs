'use strict';
// protobufjs's writer feature test: `util.Array !== Array`, where util.Array
// is Uint8Array when typed arrays exist.
var util = { Array: typeof Uint8Array !== 'undefined' ? Uint8Array : Array };
var Plain = Array;
console.log(util.Array !== Array, Plain === Array, typeof Array, typeof Plain);
console.log([1, 2] instanceof Plain, new Uint8Array(2) instanceof Plain, {} instanceof Array);
var ctors = [Array, Uint8Array];
console.log(ctors.indexOf(Array), ctors.indexOf(Uint8Array), ctors[0] === Plain);
