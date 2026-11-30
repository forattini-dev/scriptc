'use strict';
// protobufjs documents callback shapes with dotted JSDoc typedefs, which the
// TypeScript JavaScript parser reparses as namespace declarations.

/**
 * @typedef rpc.ServiceMethodCallback
 * @type {function}
 * @param {Error|null} error Error, if any
 * @param {string} [response] Response message
 * @returns {undefined}
 */

/**
 * @typedef {Object} util.Options
 * @property {number} [depth] Depth
 */

/** @param {rpc.ServiceMethodCallback} callback */
function call(callback) {
  callback(null, 'pong');
}
call(function (error, response) {
  console.log(error, response);
});
console.log('typedefs compile away');
