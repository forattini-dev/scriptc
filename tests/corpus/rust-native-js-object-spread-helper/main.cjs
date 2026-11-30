'use strict'
// Babel's `_objectSpread` as shipped in readable-stream's buffer_list.js:
// odd arguments copy enumerable keys, even ones copy all own descriptors.
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
const hidden = {}
Object.defineProperty(hidden, 'secret', { value: 42, enumerable: false })
hidden.visible = 'yes'
const merged = _objectSpread({}, { a: 1, b: 2 }, hidden)
console.log(JSON.stringify(merged), merged.secret, Object.keys(merged).join(','))
const descriptors = Object.getOwnPropertyDescriptors(hidden)
console.log(Object.keys(descriptors).join(','), descriptors.secret.enumerable, descriptors.visible.writable, typeof Object.getOwnPropertyDescriptors)
console.log(typeof Object.keys, typeof Object.getOwnPropertySymbols, typeof Object.getOwnPropertyDescriptors, typeof Object.defineProperties, typeof Object.defineProperty, typeof Object.getOwnPropertyDescriptor, typeof Object.assign, typeof Object.create, typeof Object.freeze)
