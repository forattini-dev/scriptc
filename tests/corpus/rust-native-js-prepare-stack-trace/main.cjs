'use strict';
// pino's getCallers: with a custom Error.prepareStackTrace the stack is the
// hook's result. A native binary has no JavaScript frames, so the hook sees
// an empty call-site list (the output below avoids printing frame counts).
function noOpPrepareStackTrace(_, stack) {
  return stack;
}
function getCallers() {
  const originalPrepare = Error.prepareStackTrace;
  Error.prepareStackTrace = noOpPrepareStackTrace;
  const stack = new Error().stack;
  Error.prepareStackTrace = originalPrepare;
  if (!Array.isArray(stack)) return undefined;
  return stack.slice(2).filter(Boolean).length >= 0;
}
console.log(getCallers());
Error.prepareStackTrace = (error, frames) => 'custom:' + error.message + ':' + Array.isArray(frames);
console.log(new Error('boom').stack);
Error.prepareStackTrace = undefined;
