'use strict';
// protobufjs util.isSet: `Object.hasOwnProperty.call(obj, prop)` borrows the
// constructor's inherited Object.prototype.hasOwnProperty.
function isSet(obj, prop) {
  var value = obj[prop];
  if (value != null && Object.hasOwnProperty.call(obj, prop))
    return typeof value !== 'object' || (Array.isArray(value) ? value.length : Object.keys(value).length) > 0;
  return false;
}
const base = { inherited: 1 };
const message = Object.create(base);
message.id = 7;
message.tags = [];
message.nested = { a: 1 };
message.empty = {};
console.log(isSet(message, 'id'), isSet(message, 'tags'), isSet(message, 'nested'), isSet(message, 'empty'));
console.log(isSet(message, 'inherited'), isSet(message, 'missing'), isSet({ zero: 0 }, 'zero'));
