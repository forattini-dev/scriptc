'use strict';
// grpc-js's compiled TypeScript decorators: `var _a` holds the class, then a
// data property is defined on it (and guarded by `if (_metadata)`).
let Server = (() => {
  var _a;
  return _a = class Server {
    start() {
      return 'started';
    }
  },
  (() => {
    const meta = Object.create(null);
    meta.tag = 'grpc';
    Object.defineProperty(_a, 'serviceTag', { enumerable: true, configurable: true, writable: true, value: meta });
  })(),
  _a;
})();
console.log(new Server().start(), Server.serviceTag.tag, typeof Server.serviceTag);
var holder;
try {
  Object.defineProperty(holder, 'x', { value: 1 });
} catch (error) {
  console.log(error.name, error.message);
}
