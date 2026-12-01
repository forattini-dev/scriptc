// A generator closure reads its captured binding after `yield*` completes.
function* inner(): Generator<number, string, unknown> { yield 1; return 'r'; }
function wrap(log: string[]) {
  return (function* wrapper() {
    const result = yield* inner();
    log.push('done:' + result);
  })();
}
const log: string[] = [];
console.log([...wrap(log)].length, log.join());
