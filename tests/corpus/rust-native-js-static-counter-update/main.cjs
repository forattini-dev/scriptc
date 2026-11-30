'use strict';
// grpc-js's BackoffTimeout: a static counter on the class, updated through
// `this` in a static method and read through the class name.
class BackoffTimeout {
  constructor() {
    this.id = BackoffTimeout.getNextId();
  }
  static getNextId() {
    return this.nextId++;
  }
  static reset() {
    this.nextId = 10;
    return --this.nextId;
  }
}
BackoffTimeout.nextId = 0;
const first = new BackoffTimeout();
const second = new BackoffTimeout();
console.log(first.id, second.id, BackoffTimeout.nextId);
console.log(BackoffTimeout.reset(), BackoffTimeout.getNextId(), BackoffTimeout.nextId);
