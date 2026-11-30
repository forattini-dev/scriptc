'use strict';
// undici's lib/core/errors.js shape: Error subclasses brand instances with a
// registered-symbol getter and test it in a static Symbol.hasInstance.
const kUndiciError = Symbol.for('undici.error.UND_ERR');
class UndiciError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UndiciError';
    this.code = 'UND_ERR';
  }
  static [Symbol.hasInstance](instance) {
    return instance && instance[kUndiciError] === true;
  }
  get [kUndiciError]() {
    return true;
  }
}
module.exports = { UndiciError, kUndiciError };
