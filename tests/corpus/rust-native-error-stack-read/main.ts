// Recker's tryFn copies `new Error().stack` onto its own error. A stack the
// program assigned reads back natively; capturing a fresh source stack is not
// ported yet, so reading an unassigned one throws JSR1031 (`main.ts capture`).
const error = new Error('probe');
error.stack = 'Error: probe\n    at custom';
console.log(error.stack.split('\n')[0], typeof error.stack, error.message);
const decorated = new TypeError('bad');
const loose: any = decorated;
loose.hint = 'retry';
console.log(loose.hint, decorated.name, decorated.message);
if (process.argv[2] === 'capture') {
  try {
    console.log(typeof new Error().stack);
  } catch (caught) {
    console.log((caught as Error & { code?: string }).code, (caught as Error).message);
  }
}
