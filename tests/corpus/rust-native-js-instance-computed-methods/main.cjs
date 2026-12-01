'use strict';
// OpenTelemetry's DiagConsoleLogger installs one method per level under
// computed names in its constructor.
const consoleMap = [
  { n: 'error', c: 'error' },
  { n: 'warn', c: 'warn' },
  { n: 'info', c: 'info' },
  { n: 'debug', c: 'log' },
];
const sink = { error: (...a) => `E:${a.join(',')}`, warn: (...a) => `W:${a.join(',')}`, info: (...a) => `I:${a.join(',')}`, log: (...a) => `L:${a.join(',')}` };
class DiagConsoleLogger {
  constructor() {
    function consoleFunc(funcName) {
      return function (...args) {
        const theFunc = sink[funcName];
        return typeof theFunc === 'function' ? theFunc.apply(sink, args) : undefined;
      };
    }
    for (let i = 0; i < consoleMap.length; i++) {
      this[consoleMap[i].n] = consoleFunc(consoleMap[i].c);
    }
  }
}
const logger = new DiagConsoleLogger();
console.log(logger.error('a', 1), logger.warn('b'), logger.info(), logger.debug('d'));
console.log(typeof logger.error, typeof logger.verbose, logger instanceof DiagConsoleLogger);
const key = 'extra';
logger[key] = 42;
console.log(logger.extra, logger[key] === logger.extra);
