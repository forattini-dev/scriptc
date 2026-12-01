'use strict';
// pino's proto.js: symbols destructured from another module key data
// properties beside a computed `Symbol.toStringTag` getter.
const symbols = { lsCacheSym: Symbol('pino.lsCache'), writeSym: Symbol('pino.write') };
const { lsCacheSym, writeSym } = symbols;
const prototype = {
  get level() {
    return 'info';
  },
  get [Symbol.toStringTag]() {
    return 'Pino';
  },
  [lsCacheSym]: { info: '{"level":30' },
  [writeSym]: function (msg) {
    return this[lsCacheSym].info + ',"msg":"' + msg + '"}';
  },
  ['plain' + 1]: true,
};
const instance = Object.create(prototype);
console.log(Object.prototype.toString.call(instance), instance.level, instance[writeSym]('hi'), instance.plain1);
console.log(Object.getOwnPropertySymbols(prototype).length, Object.keys(prototype).join(','));
