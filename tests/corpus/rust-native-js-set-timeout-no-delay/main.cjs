'use strict';
// protobufjs's Root#load queues work with `setTimeout(fn)`: an omitted delay
// behaves like 1 ms, ordered with zero-delay timers by insertion.
var queued = 0;
var order = [];
function finish() {
  if (--queued === 0) console.log(order.join(','));
}
['a.proto', 'b.proto'].forEach(function (filename) {
  ++queued;
  setTimeout(function () {
    order.push(filename);
    finish();
  });
});
++queued;
setTimeout(function () {
  order.push('zero');
  finish();
}, 0);
console.log('scheduled', queued);
