// zod's compiled to-json-schema: `var _a;` then
// `(_a = result.schema).default ?? (_a.default = result.schema._prefault)`.
function finalize(result, io) {
  var _a;
  if (io === 'input' && '_prefault' in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  return result.schema;
}
console.log(JSON.stringify(finalize({ schema: { type: 'string', _prefault: 'x' } }, 'input')));
console.log(JSON.stringify(finalize({ schema: { type: 'number', default: 1, _prefault: 2 } }, 'input')));
console.log(JSON.stringify(finalize({ schema: { type: 'boolean', _prefault: true } }, 'output')));
let holder = Math.random() > 2 ? 'text' : { count: 0 };
holder.count = 5;
console.log(JSON.stringify(holder));
try {
  let missing = Math.random() > 2 ? { a: 1 } : undefined;
  missing.a = 2;
} catch (error) {
  console.log(error.constructor.name, error.message);
}
