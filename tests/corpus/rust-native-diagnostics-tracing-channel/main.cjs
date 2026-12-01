'use strict';
// pino creates `diagChan.tracingChannel('pino_asJson')` at module load and
// wraps serialization with `asJsonChan.traceSync(_asJson, store, this, ...)`
// when the channel has subscribers.
const diagChan = require('node:diagnostics_channel');
const asJsonChan = diagChan.tracingChannel('pino_asJson');

function asJson(obj, msg) {
  if (asJsonChan.hasSubscribers === false) {
    return _asJson.call(this, obj, msg);
  }
  const store = { instance: this, arguments };
  return asJsonChan.traceSync(_asJson, store, this, obj, msg);
}
function _asJson(obj, msg) {
  if (msg === 'boom') throw new Error('serialization failed');
  return JSON.stringify({ level: this.level, msg, ...obj });
}
const logger = { level: 30 };
console.log('fast', asJson.call(logger, { a: 1 }, 'hello'), asJsonChan.hasSubscribers);

const events = [];
const handlers = {
  start: (context) => events.push(`start:${context.arguments.length}`),
  end: (context) => events.push(`end:${context.result ?? context.error.message}`),
  error: (context) => events.push(`error:${context.error.message}`),
};
asJsonChan.subscribe(handlers);
console.log('traced', asJson.call(logger, { b: 2 }, 'world'), asJsonChan.hasSubscribers);
try {
  asJson.call(logger, {}, 'boom');
} catch (error) {
  events.push(`caught:${error.message}`);
}
console.log(events.join(' | '));
console.log(asJsonChan.start.name, asJsonChan.error.name, asJsonChan.unsubscribe(handlers), asJsonChan.hasSubscribers);
