'use strict';
// grpc-js's BackoffTimeout#ref/unref: TypeScript's downleveled optional call
// reads the timer method as a value and invokes it with `call`.
class Backoff {
  constructor() {
    this.timerId = setTimeout(() => {
      console.log('fired', this.timerId.hasRef());
    }, 5);
  }
  unref() {
    var _a, _b;
    (_b = (_a = this.timerId).unref) === null || _b === void 0 ? void 0 : _b.call(_a);
  }
  ref() {
    var _a, _b;
    (_b = (_a = this.timerId).ref) === null || _b === void 0 ? void 0 : _b.call(_a);
  }
}
const backoff = new Backoff();
backoff.unref();
console.log('unref', backoff.timerId.hasRef());
backoff.ref();
console.log('ref', backoff.timerId.hasRef());
