'use strict';
// safe-stable-stringify: the %TypedArray%.prototype Symbol.toStringTag getter
// distinguishes typed arrays from other values.
const typedArrayPrototypeGetSymbolToStringTag =
  Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(Object.getPrototypeOf(new Int8Array())),
    Symbol.toStringTag
  ).get;
function isTypedArrayWithEntries(value) {
  return typedArrayPrototypeGetSymbolToStringTag.call(value) !== undefined && value.length !== 0;
}
const values = [new Int8Array(2), new Uint8Array(0), Buffer.from('ab'), new Float64Array([1.5]), [1, 2], { length: 1 }, 'text', 7];
for (const value of values) {
  console.log(String(typedArrayPrototypeGetSymbolToStringTag.call(value)), isTypedArrayWithEntries(value));
}
console.log(typeof typedArrayPrototypeGetSymbolToStringTag, Object.getPrototypeOf(new Int8Array()) === Object.getPrototypeOf(new Int8Array(3)));
