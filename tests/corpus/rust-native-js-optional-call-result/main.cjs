'use strict';
// graphql's Queue: `this._waiters.shift()?.()` calls the dequeued waiter
// when there is one and is a no-op on an empty queue.
class Queue {
  constructor() {
    this._waiters = [];
    this._log = [];
  }
  wait(label) {
    this._waiters.push(() => this._log.push('woke ' + label));
  }
  flush() {
    let rounds = 0;
    while (rounds < 3) {
      this._waiters.shift()?.();
      rounds++;
    }
    return this._log.join(',');
  }
}
const queue = new Queue();
queue.wait('a');
queue.wait('b');
console.log(queue.flush(), queue._waiters.length);
const factories = [() => (x) => x * 2, () => undefined];
console.log(factories[0]()?.(21), factories[1]()?.(21));
let calls = 0;
const next = () => { calls++; return null; };
console.log(next()?.(calls++), calls);
