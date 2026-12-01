'use strict';
// pino.destination(dest = process.stdout.fd): the default infers a number,
// but callers also pass an options object that the body detects with typeof.
function normalize(fd) { return typeof fd === 'number' ? fd : 1; }
const destination = (dest = 1) => {
  if (typeof dest === 'object') {
    dest.dest = normalize(dest.dest || 1);
    return `object:${dest.dest}:${dest.sync}`;
  }
  return `fd:${dest}`;
};
console.log(destination());
console.log(destination(2));
console.log(destination({ dest: 3, sync: false }));
console.log(destination({ sync: true }));
function label(name = 'anon') {
  return typeof name === 'string' ? name.toUpperCase() : 'other';
}
console.log(label(), label('pino'));
