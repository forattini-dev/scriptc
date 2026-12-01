'use strict';
// Like raffel's docs UI `require('typescript')` inside a try block: a require
// of an oversized CommonJS module throws JSR1031 when it runs.
exports.load = function load() {
  try {
    return require('./big.cjs').describe();
  } catch (error) {
    return 'require failed ' + error.code;
  }
};
