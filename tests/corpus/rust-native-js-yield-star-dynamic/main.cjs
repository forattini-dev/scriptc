'use strict';
// graphql's Queue.forEachBatch: `yield* generator` delegates to an erased
// iterable, and the delegate's completion runs the code after it.
function wrap(source, log) {
  return (function* wrapper() {
    const result = yield* source;
    log.push('done:' + String(result));
  })();
}
function* inner() {
  const got = yield 1;
  yield 'got ' + got;
  return 'inner-result';
}
const sources = [inner(), [10, 20], new Set(['s']), 'hi'];
for (const source of sources) {
  const log = [];
  const wrapped = wrap(source, log);
  const first = wrapped.next();
  const second = wrapped.next('sent');
  const rest = [...wrapped];
  console.log(JSON.stringify([first, second, rest, log]));
}
const closing = [];
const tracked = {
  [Symbol.iterator]() {
    let n = 0;
    return {
      next: () => ({ value: n++, done: n > 5 }),
      return: () => { closing.push('closed'); return { done: true }; },
    };
  },
};
const delegating = wrap(tracked, closing);
console.log(delegating.next().value, delegating.next().value, JSON.stringify(delegating.return()), closing.join(','));
try {
  wrap(42, []).next();
} catch (error) {
  console.log(error.constructor.name);
}
