'use strict';
// js-yaml's YAMLException: an ES5 error constructor that calls
// `Error.call(this)`. The call builds and discards a fresh Error; `this` keeps
// only the fields the constructor assigns.
function YAMLException(reason, mark) {
  Error.call(this);
  this.name = 'YAMLException';
  this.reason = reason;
  this.mark = mark;
  this.message = reason + (mark ? ' (' + mark.line + ':' + mark.column + ')' : '');
}
YAMLException.prototype = Object.create(Error.prototype);
YAMLException.prototype.constructor = YAMLException;
YAMLException.prototype.toString = function toString() {
  return this.name + ': ' + this.message;
};

let calls = 0;
function counted(message) {
  calls += 1;
  return message;
}
function Tagged(message) {
  TypeError.call(this, counted(message));
  this.tag = 'tagged';
}

const error = new YAMLException('bad indentation', { line: 3, column: 7 });
console.log(error.name, error.reason, error.message);
console.log(String(error), error instanceof YAMLException, error instanceof Error);
console.log(Object.keys(error).join(','));
try {
  throw new YAMLException('unexpected end');
} catch (caught) {
  console.log('caught', caught.toString());
}
const tagged = new Tagged('ignored');
console.log(tagged.tag, tagged.message, calls);

// Members inherited from Error.prototype, and ToPrimitive on ordinary objects.
function Plain(message) {
  if (message !== undefined) this.message = message;
}
Plain.prototype = Object.create(Error.prototype);
console.log(String(new Plain()), String(new Plain('boom')), new Plain().name);
console.log(new Plain('x') instanceof Error, Object.keys(Error.prototype).length);
function Valued() {}
Valued.prototype.toString = function toString() {
  return {};
};
Valued.prototype.valueOf = function valueOf() {
  return 7;
};
function Opaque() {}
Opaque.prototype.toString = function toString() {
  return {};
};
Opaque.prototype.valueOf = function valueOf() {
  return {};
};
console.log(String(new Valued()), `${new Valued()}`);
try {
  String(new Opaque());
} catch (caught) {
  console.log(caught instanceof TypeError, caught.message);
}
