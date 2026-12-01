'use strict';
// graphql's AccumulatorMap: a JS class extending the builtin Map with an
// accumulating method and a Symbol.toStringTag getter.
class AccumulatorMap extends Map {
  get [Symbol.toStringTag]() {
    return 'AccumulatorMap';
  }
  add(key, item) {
    const group = this.get(key);
    if (group === undefined) {
      this.set(key, [item]);
    } else {
      group.push(item);
    }
  }
}
const fields = new AccumulatorMap();
fields.add('a', 1);
fields.add('b', 2);
fields.add('a', 3);
console.log(fields.size, JSON.stringify([...fields]), fields.has('b'), fields.get('a').length);
for (const [key, group] of fields) console.log(key, group.join('+'));
console.log(fields instanceof Map, fields instanceof AccumulatorMap, Object.prototype.toString.call(fields));
const keys = [...fields.keys()].join(',');
fields.delete('b');
console.log(keys, fields.size, [...fields.values()].map((g) => g.length).join(','));
// graphql passes the accumulator through records and untyped parameters.
function summarize(groups) {
  const lines = [];
  for (const [key, list] of groups) lines.push(key + '=' + list.length);
  return lines.join(';') + ' size=' + groups.size + ' has=' + groups.has('a') + ' get=' + (groups.get('a') || []).join('/');
}
const holder = { groupedFieldSet: fields, other: [1] };
console.log(summarize(holder.groupedFieldSet), holder.groupedFieldSet instanceof Map);
const erased = [fields, new Map([['z', [9]]])];
for (const group of erased) {
  group.set('q', [7]);
  console.log(JSON.stringify([...group.keys()]), group.size, [...group].length);
}
function groupBy(list, keyFn) {
  const result = new AccumulatorMap();
  for (const item of list) result.add(keyFn(item), item);
  return result;
}
const byParity = groupBy([1, 2, 3, 4, 5], (n) => (n % 2 ? 'odd' : 'even'));
console.log(summarize(byParity), JSON.stringify(Array.from(byParity.values())));
