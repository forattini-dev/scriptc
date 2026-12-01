'use strict';
// sonic-boom: a function constructor inherits EventEmitter through
// util.inherits, then emits and listens through its own prototype chain.
const EventEmitter = require('events');
const inherits = require('util').inherits;
function SonicBoom(name) {
  if (!(this instanceof SonicBoom)) return new SonicBoom(name);
  this.name = name;
  this._buf = '';
}
inherits(SonicBoom, EventEmitter);
SonicBoom.prototype.write = function (data) {
  this._buf += data;
  this.emit('write', data.length);
  return true;
};
const sink = new SonicBoom('dest');
sink.on('write', (n) => console.log('wrote', n));
sink.once('ready', () => console.log('ready once'));
sink.write('hello');
sink.emit('ready');
sink.emit('ready');
console.log(sink instanceof EventEmitter, SonicBoom.super_ === EventEmitter, sink._buf, sink.listenerCount('write'));
