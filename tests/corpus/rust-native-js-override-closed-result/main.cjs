'use strict';
// yaml: YAMLSeq.toJSON returns an array; YAMLOMap (an ordered map over the
// same items) overrides it to return a Map. Calls through the base see both.
class YAMLSeq {
  constructor(items) { this.items = items; }
  toJSON(_, ctx) {
    const seq = [];
    for (const item of this.items) seq.push(ctx?.upper ? String(item).toUpperCase() : item);
    return seq;
  }
}
class YAMLOMap extends YAMLSeq {
  toJSON(_, ctx) {
    const map = new Map();
    for (const [key, value] of this.items) map.set(key, ctx?.upper ? String(value).toUpperCase() : value);
    return map;
  }
}
const nodes = [new YAMLSeq(['a', 'b']), new YAMLOMap([['k', 'v']])];
for (const node of nodes) {
  const value = node.toJSON(undefined, { upper: true });
  console.log(Array.isArray(value) ? `seq:${value.join(',')}` : `map:${[...value.entries()].join(';')}`);
}
console.log(JSON.stringify(new YAMLSeq([1, 2]).toJSON()));
