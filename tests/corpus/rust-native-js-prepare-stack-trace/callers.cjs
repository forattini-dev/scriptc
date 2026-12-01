'use strict';
// pino's getCallers shape: after `Array.isArray(stack)` the checker views the
// stack as `string & any[]`; slicing and iterating use the live array.
function noOpPrepareStackTrace(_, stack) {
  return stack;
}
function getCallers() {
  const originalPrepare = Error.prepareStackTrace;
  Error.prepareStackTrace = noOpPrepareStackTrace;
  const stack = new Error().stack;
  Error.prepareStackTrace = originalPrepare;
  if (!Array.isArray(stack)) return undefined;
  const entries = stack.slice(2);
  const fileNames = [];
  for (const entry of entries) {
    if (!entry) continue;
    fileNames.push(typeof entry.getFileName());
  }
  return Array.isArray(fileNames);
}
console.log(getCallers());
