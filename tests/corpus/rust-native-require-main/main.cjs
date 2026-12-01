'use strict';
// pino's transport skips its preload guard unless `require.main === undefined`;
// a compiled program is always its own main module.
function preloaded() {
  return require.main === undefined;
}
console.log('main', preloaded(), typeof require.main, require.main === require.main, Boolean(require.main));
