'use strict';
// pino's logger is an ordinary object whose prototype chain reaches
// EventEmitter.prototype without running the EventEmitter constructor.
// Node keeps listeners in `this._events`, created by the first `on` and
// otherwise inherited, so a child made with Object.create shares them.
const { EventEmitter } = require('node:events');

const proto = { kind: 'logger' };
Object.setPrototypeOf(proto, EventEmitter.prototype);

const parent = Object.create(proto);
console.log('fresh', parent.emit('level-change', 'info'), parent.listenerCount('level-change'));
parent.on('level-change', function (level) {
  console.log('parent heard', level, this === parent ? 'parent' : this.kind);
});
const child = Object.create(parent);
child.emit('level-change', 'debug');
child.once('level-change', (level) => console.log('once', level));
console.log('shared', parent.listenerCount('level-change'), child.listenerCount('level-change'));
parent.emit('level-change', 'warn');
console.log('after once', parent.listenerCount('level-change'));

const sibling = Object.create(proto);
sibling.on('x', (value) => console.log('sibling', value));
console.log('isolated', parent.listenerCount('x'), sibling.listenerCount('x'));
sibling.off('x', () => {});
console.log('emit result', sibling.emit('x', 1), sibling.emit('missing'));

try {
  sibling.emit('error', new Error('boom'));
} catch (error) {
  console.log('error thrown', error.message);
}
console.log('instanceof', sibling instanceof EventEmitter, ({}) instanceof EventEmitter);
console.log('shadow', typeof Object.assign(Object.create(proto), { on: 1 }).on);
