'use strict';
// safe-stable-stringify: `const { hasOwnProperty } = Object.prototype` and
// `hasOwnProperty.call(value, key)` on arbitrary objects.
const { hasOwnProperty } = Object.prototype;
const sym = Symbol('own');
const base = { inherited: 1 };
const value = Object.create(base);
value.own = 2;
value[sym] = 3;
console.log(typeof hasOwnProperty, hasOwnProperty.call(value, 'own'), hasOwnProperty.call(value, 'inherited'), hasOwnProperty.call(value, sym));
console.log(hasOwnProperty.call([1, 2], '0'), hasOwnProperty.call([1, 2], 'length'), hasOwnProperty.call({ 1: 'x' }, 1));
try {
  hasOwnProperty.call(null, 'x');
} catch (error) {
  console.log(error.constructor.name, error.message);
}
console.log(Object.prototype.hasOwnProperty === hasOwnProperty);
