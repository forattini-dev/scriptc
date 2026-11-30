'use strict';
// grpc-js's channelz walks a @js-sdsl/ordered-map with `let i; for (i =
// map.lowerBound(id); !i.equals(map.end()); i = i.next())`: a hoisted slot of
// an iterator subclass passed where its base class is expected.
class ContainerIterator {
  constructor(index) {
    this.index = index;
  }
  equals(other) {
    return this.index === other.index;
  }
}
class OrderedMapIterator extends ContainerIterator {
  constructor(map, index) {
    super(index);
    this.map = map;
  }
  get pointer() {
    return this.map.entries[this.index];
  }
  next() {
    return new OrderedMapIterator(this.map, this.index + 1);
  }
}
class OrderedMap {
  constructor(entries) {
    this.entries = entries;
  }
  lowerBound(key) {
    let index = this.entries.findIndex((entry) => entry[0] >= key);
    return new OrderedMapIterator(this, index < 0 ? this.entries.length : index);
  }
  end() {
    return new OrderedMapIterator(this, this.entries.length);
  }
}
const channels = new OrderedMap([[1, 'a'], [3, 'b'], [5, 'c'], [8, 'd']]);
const result = [];
let i;
for (i = channels.lowerBound(3); !i.equals(channels.end()) && result.length < 2; i = i.next()) {
  result.push(i.pointer[1]);
}
console.log(result.join(','), i instanceof ContainerIterator, i.index);
