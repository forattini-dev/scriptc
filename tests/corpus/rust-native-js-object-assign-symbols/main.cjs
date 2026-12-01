'use strict';
// pino: `Object.assign(instance, { levels, [streamSym]: stream, ... })` copies
// symbol-keyed own properties as well as string-keyed ones.
const streamSym = Symbol('pino.stream');
const timeSym = Symbol('pino.time');
const prototype = { get level() { return this._level; } };
const instance = Object.create(prototype);
const stream = { write: (s) => s.length };
const result = Object.assign(instance, { _level: 'info', levels: { info: 30 }, [streamSym]: stream, [timeSym]: () => 'now' });
console.log(result === instance, instance.level, instance[streamSym].write('abc'), instance[timeSym](), Object.getOwnPropertySymbols(instance).length);
const copy = Object.assign({}, instance);
console.log(Object.keys(copy).join(','), typeof copy[streamSym], copy[timeSym]());
const merged = Object.assign(Object.create(null), { a: 1 }, { [timeSym]: 2 });
console.log(merged.a, merged[timeSym], Object.getOwnPropertySymbols(merged).map(String).join());
