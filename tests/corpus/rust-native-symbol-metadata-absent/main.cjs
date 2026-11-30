'use strict';
// grpc-js's compiled TS 5 decorators probe `Symbol.metadata`, which the
// pinned Node 24 runtime does not define.
const _metadata = typeof Symbol === 'function' && Symbol.metadata ? Object.create(null) : void 0;
console.log(typeof Symbol.metadata, _metadata === undefined, Symbol.metadata === undefined);
console.log(typeof Symbol.iterator, typeof Symbol.dispose);
class Service {}
const store = {};
Object.defineProperty(store, Symbol.metadata, { enumerable: true, value: 'meta' });
Object.defineProperty(store, 42, { enumerable: true, value: 'answer' });
if (_metadata) Object.defineProperty(Service, Symbol.metadata, { value: _metadata });
console.log(JSON.stringify(store), store.undefined, typeof Service);
