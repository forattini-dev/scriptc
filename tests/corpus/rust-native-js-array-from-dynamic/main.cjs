'use strict';
// graphql's valueToLiteral: `Array.from(value, convert)` on an erased value
// that may be an array, a Set, a Map, a string, an iterator or an array-like.
function toList(value) {
  return Array.from(value, (item, index) => (typeof item === 'number' ? item * 10 + index : String(item)));
}
function* numbers() {
  yield 1;
  yield 2;
}
const inputs = [[1, 2, undefined, 3], new Set([4, 5]), new Map([['k', 1]]), 'a😀b', numbers(), { length: 2, 0: 7, 1: 8 }, { length: 'x' }, { 0: 1 }];
for (const input of inputs) console.log(JSON.stringify(toList(input)));
for (const bad of [undefined, null]) {
  try {
    toList(bad);
  } catch (error) {
    console.log(error.constructor.name, error.message);
  }
}
