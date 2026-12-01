'use strict';
// pino/lib/proto.js: a prototype literal with named and symbol-keyed
// accessors and data members, chained onto EventEmitter.prototype, then
// instantiated with Object.create and read through `this`.
const { EventEmitter } = require('node:events');

const getLevelSym = Symbol('pino.getLevel');
const setLevelSym = Symbol('pino.setLevel');
const levelValSym = Symbol('pino.levelVal');
const lsCacheSym = Symbol('pino.lsCache');

function getLevel() { return this[levelValSym] === 30 ? 'info' : 'warn'; }
function setLevel(level) { this[levelValSym] = level === 'info' ? 30 : 40; }

const prototype = {
  version: '10.3.1',
  get level () { return this[getLevelSym]() },
  set level (lvl) { this[setLevelSym](lvl) },
  get levelVal () { return this[levelValSym] },
  get [Symbol.toStringTag] () { return 'Pino' },
  [lsCacheSym]: { 30: '{"level":30' },
  [getLevelSym]: getLevel,
  [setLevelSym]: setLevel,
};
Object.setPrototypeOf(prototype, EventEmitter.prototype);

const instance = Object.create(prototype);
instance.level = 'info';
console.log(instance.level, instance.levelVal, instance[lsCacheSym][30], instance.version);
console.log(Object.prototype.toString.call(instance), prototype[Symbol.toStringTag]);
instance.level = 'warn';
console.log(instance.level, instance.levelVal, Object.keys(prototype).join(','));
instance.on('level-change', (name) => console.log('event', name));
instance.emit('level-change', instance.level);
console.log(typeof instance.on, instance instanceof EventEmitter);
