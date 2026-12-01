'use strict';
// Loaded through a require created from the importing module's location.
exports.transpile = (source) => source.replace(/: \w+/g, '');
exports.loads = (exports.loads || 0) + 1;
