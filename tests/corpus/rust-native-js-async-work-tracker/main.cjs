'use strict';
// graphql's AsyncWorkTracker: an async method awaited through a method that
// returns either nothing or that method's promise.
function isPromiseLike(value) {
  return typeof value?.then === 'function';
}
class AsyncWorkTracker {
  constructor() {
    this.pendingAsyncWork = new Set();
  }
  add(promiseLike) {
    const pendingAsyncWork = this.pendingAsyncWork;
    const promiseToSettle = promiseLike.then(() => {
      pendingAsyncWork.delete(promiseToSettle);
    }, () => {
      pendingAsyncWork.delete(promiseToSettle);
    });
    pendingAsyncWork.add(promiseToSettle);
  }
  addValues(values) {
    for (const value of values) {
      if (isPromiseLike(value)) this.add(value);
    }
  }
  wait() {
    if (this.pendingAsyncWork.size === 0) {
      return;
    }
    return this.waitForPendingAsyncWork();
  }
  async waitForPendingAsyncWork() {
    while (this.pendingAsyncWork.size > 0) {
      await Promise.allSettled(Array.from(this.pendingAsyncWork));
    }
  }
}
const tracker = new AsyncWorkTracker();
const log = [];
tracker.addValues([1, Promise.resolve('a').then((v) => log.push(v)), Promise.reject(new Error('b')), 'x']);
console.log(tracker.pendingAsyncWork.size, tracker.wait() instanceof Promise);
Promise.resolve(tracker.wait()).then(() => {
  console.log('settled', tracker.pendingAsyncWork.size, log.join(','));
  const after = tracker.wait();
  console.log(after === undefined, typeof after);
});
