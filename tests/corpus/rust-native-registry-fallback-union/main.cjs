'use strict';
// thread-stream (pino's transport) chooses its registry at load time and
// calls `registry.register(stream, worker)` on whichever class won.
class FakeFinalizationRegistry {
  register (target, held) { console.log('fake register', typeof target, held.name); }
  unregister () { return false; }
}
const useFake = process.env.SCRIPTC_FAKE_REGISTRY === '1';
const FinalizationRegistry = useFake ? FakeFinalizationRegistry : global.FinalizationRegistry || FakeFinalizationRegistry;
const registry = new FinalizationRegistry((worker) => { console.log('collected', worker.name); });
function track (stream, worker) {
  registry.register(stream, worker);
  return worker.name;
}
console.log('tracked', track({ id: 1 }, { name: 'w1' }));
console.log('kind', registry instanceof FakeFinalizationRegistry ? 'fake' : 'native');
const fake = new FakeFinalizationRegistry();
const either = [registry, fake][1];
either.register({}, { name: 'w2' });

// thread-stream's WeakRef fallback follows the same shape.
class FakeWeakRef {
  constructor (value) { this._value = value; }
  deref () { return this._value; }
}
const WeakRef = useFake ? FakeWeakRef : global.WeakRef || FakeWeakRef;
const target = { id: 2 };
const ref = new WeakRef(target);
console.log('weakref', typeof global.WeakRef, typeof global.FinalizationRegistry, ref.deref() === target, ref instanceof FakeWeakRef);
