'use strict'
// undici's MemoryCacheStore keeps its accounting in private fields updated
// with compound assignment.
class Store {
  #size = 0
  #count = 0
  #label = 'store'
  add (entry) {
    this.#size += entry.size
    this.#count += 1
    this.#label += `+${entry.name}`
    return this.#size
  }
  remove (entry) {
    this.#size -= entry.size
    this.#count -= 1
    return this.#count
  }
  scale (factor) {
    this.#size *= factor
    this.#count <<= 1
    return [this.#size, this.#count]
  }
  touch () {
    const before = this.#count++
    const after = ++this.#count
    this.#count--
    return [before, after, this.#count]
  }
  describe () { return `${this.#label} size=${this.#size} count=${this.#count}` }
  static bumpOther (other) { other.#count += 1 }
}
const store = new Store()
console.log(store.add({ size: 10, name: 'a' }), store.add({ size: 5, name: 'b' }))
console.log(store.remove({ size: 10 }), store.describe())
console.log(store.scale(3).join(','), store.touch().join(','), store.describe())
let reads = 0
const pick = () => { reads += 1; return store }
class Probe {
  #hits = 1
  run (target) { return (target(), this.#hits += 2) }
}
console.log(new Probe().run(pick), reads)
try {
  Store.bumpOther({})
} catch (error) {
  console.log(error.name, error.message)
}
