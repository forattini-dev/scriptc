// zod v3's cleanParams: callers mostly pass `{ message }` records, but the
// body accepts a function or a string too, tested with typeof.
function cleanParams(params, data) {
  const p = typeof params === 'function' ? params(data) : typeof params === 'string' ? { message: params } : params;
  const p2 = typeof p === 'string' ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}) {
  return (data) => (check(data) ? 'ok' : cleanParams(_params, data).message);
}
console.log(custom((v) => v > 0, { message: 'positive' })(-1), custom((v) => v > 0)(1));
console.log(cleanParams({ message: 'rec' }, 0).message, cleanParams('str', 0).message);
console.log(cleanParams((d) => ({ message: `fn ${d}` }), 2).message, cleanParams((d) => `text ${d}`, 3).message);
function maybeCall(callback) {
  return typeof callback === 'function' ? callback() : 'none';
}
console.log(maybeCall(() => 'called'), maybeCall(undefined));
