'use strict';
// pino's hasBeenTampered: a process stream whose `write` was replaced no
// longer matches its constructor's prototype write.
function hasBeenTampered(stream) {
  return stream.write !== stream.constructor.prototype.write;
}
console.log(hasBeenTampered(process.stdout), hasBeenTampered(process.stderr), Object.keys(process.stdout).includes('constructor'));
const original = process.stdout.write;
process.stdout.write = function (chunk) {
  return original.call(process.stdout, chunk);
};
console.log(hasBeenTampered(process.stdout));
