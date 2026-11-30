'use strict';
// undici's CacheStorage stores `const keys = this.#caches.keys()` and returns
// `[...keys]`; TypeScript 5.6+ types the local as MapIterator.
class CacheStorage {
  /** @type {Map<string, string[]>} */
  #caches = new Map();
  open(name) {
    if (!this.#caches.has(name)) this.#caches.set(name, []);
    return this.#caches.get(name);
  }
  keys() {
    const keys = this.#caches.keys();
    return [...keys];
  }
  firstValue() {
    const values = this.#caches.values();
    const step = values.next();
    return step.done ? 'none' : JSON.stringify(step.value);
  }
}
const storage = new CacheStorage();
storage.open('v1').push('a');
storage.open('v2');
console.log(JSON.stringify(storage.keys()), storage.firstValue());
const pairs = new Map([[1, 'one'], [2, 'two']]);
const entries = pairs.entries();
console.log(JSON.stringify([...entries]), JSON.stringify([...pairs.values()]));
