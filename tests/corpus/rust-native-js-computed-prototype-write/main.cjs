'use strict';
// grpc-js's makeClientConstructor installs methods with computed keys on a
// class prototype: compiled natively that write refuses with JSR1031 when it
// runs (`node main.cjs install`); the rest of the class keeps working.
class Client {
  close() {
    return 'closed';
  }
}
function makeClientConstructor(methods) {
  class ServiceClientImpl extends Client {}
  for (const name of Object.keys(methods)) {
    ServiceClientImpl.prototype[name] = methods[name];
    Object.assign(ServiceClientImpl.prototype[name], { path: '/' + name });
  }
  return ServiceClientImpl;
}
console.log(new Client().close());
if (process.argv[2] === 'install') {
  try {
    const Impl = makeClientConstructor({ ping: () => 'pong' });
    console.log(typeof Impl);
  } catch (error) {
    console.log(error.code, error.message);
  }
}
