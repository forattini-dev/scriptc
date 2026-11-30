'use strict';
// grpc-js's bindManyPorts awaits `Promise.all(restAddresses.map(...))` where
// the mapped list mixes record shapes, so the input is an erased value.
// Promise.all drains any iterable and resolves each entry.
function bindOne(address, delay) {
  return new Promise((resolve) => setTimeout(() => resolve({ port: address.port || 0, host: address.host || address.path }), delay));
}
async function bindMany(addressList) {
  const rest = addressList
    .slice(1)
    .map((address) => (address.host ? { host: address.host, port: 9 } : address));
  const results = await Promise.all(rest.map((address, index) => bindOne(address, 3 - index)));
  return [addressList[0].host, ...results.map((result) => `${result.host}:${result.port}`)].join(' ');
}
function* entries() {
  yield 1;
  yield Promise.resolve('two');
  yield bindOne({ host: 'h', port: 4 }, 1);
}
async function settle(iterable) {
  return Promise.all(iterable);
}
async function main() {
  console.log(await bindMany([{ host: 'a', port: 1 }, { path: '/sock' }, { host: 'b', port: 2 }, { host: 'c', port: 3 }]));
  const mixed = await settle(entries());
  console.log(JSON.stringify(mixed));
  console.log(JSON.stringify(await settle([])));
  try {
    await settle([Promise.resolve(1), Promise.reject(new Error('second failed')), Promise.reject(new Error('third'))]);
  } catch (error) {
    console.log('rejected', error.message);
  }
}
main();
