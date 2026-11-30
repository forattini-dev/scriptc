'use strict'
// Babel's `_defineProperty` / `_toPropertyKey` / `_toPrimitive` as shipped in
// readable-stream: `key = _toPropertyKey(key)` narrows a string | symbol
// result back into the string slot.
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return typeof key === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (typeof input !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (typeof res !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
const target = { existing: 0 }
for (const key of ['existing', 'added', 'other']) _defineProperty(target, key, key.length)
console.log(JSON.stringify(target), Object.keys(target).join(','))
