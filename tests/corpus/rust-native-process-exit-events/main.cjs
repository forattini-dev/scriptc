'use strict';
// on-exit-leak-free: listeners installed with a computed event name; exit
// listeners run once with the exit code, also on process.exit().
const functions = {
  exit: (code) => console.log('exit listener', code),
};
function install(event) {
  process.on(event, functions[event]);
}
install('exit');
const extra = () => console.log('removed listener ran');
process.on('exit', extra);
process.removeListener('exit', extra);
process.on('SIGINT', () => {
  console.log('sigint');
});
const beforeEvent = ['before', 'Exit'].join('');
if (process.argv[2] === 'before') process.on(beforeEvent, () => {});
console.log('main done');
if (process.argv[2] === 'explicit') process.exit(3);
