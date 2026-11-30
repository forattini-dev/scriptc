'use strict';
// undici's lib/core/connect.js types its callback with
// `(...args: [null, Socket] | [Error, null]) => void` and releases it with
// `callback = null` before invoking it, so it fires at most once.
/** @typedef {[null, { host: string }] | [Error, null]} CallbackArgs */
/** @typedef {(...args: CallbackArgs) => void} ConnectorCallback */

/**
 * @param {{ hostname: string, fail?: boolean }} opts
 * @param {ConnectorCallback} callback
 */
function connect(opts, callback) {
  const settle = (error) => {
    if (callback) {
      const cb = callback;
      callback = null;
      if (error) {
        cb(error, null);
      } else {
        cb(null, { host: opts.hostname });
      }
    }
  };
  setTimeout(() => settle(opts.fail ? new Error(`refused ${opts.hostname}`) : null), 1);
  setTimeout(() => settle(new Error('late duplicate')), 2);
  return callback === null;
}
/** @type {ConnectorCallback} */
const report = (error, socket) => {
  console.log(error ? `error ${error.message}` : `socket ${socket && socket.host}`);
};
console.log('released early', connect({ hostname: 'a.test' }, report));
connect({ hostname: 'b.test', fail: true }, report);
