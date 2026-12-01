'use strict';
// pino's proto.js and symbols.js: an object literal mixing accessors with
// symbol-keyed methods, used as a prototype and read through the symbols.
const setLevelSym = Symbol('pino.setLevel');
const getLevelSym = Symbol('pino.getLevel');
const levelValSym = Symbol('pino.levelVal');
const writeSym = Symbol('pino.write');
function setLevel(level) {
  this[levelValSym] = level === 'debug' ? 20 : 30;
}
function getLevel() {
  return this[levelValSym] === 20 ? 'debug' : 'info';
}
const prototype = {
  get level() {
    return this[getLevelSym]();
  },
  set level(lvl) {
    this[setLevelSym](lvl);
  },
  get levelVal() {
    return this[levelValSym];
  },
  [writeSym]: function (msg) {
    return 'wrote ' + msg + ' at ' + this.levelVal;
  },
  [getLevelSym]: getLevel,
  [setLevelSym]: setLevel,
};
const instance = Object.create(prototype);
instance.level = 'debug';
console.log(instance.level, instance.levelVal, instance[writeSym]('hello'));
instance[setLevelSym]('info');
console.log(instance.level, typeof prototype[writeSym], Object.getOwnPropertySymbols(prototype).length);
