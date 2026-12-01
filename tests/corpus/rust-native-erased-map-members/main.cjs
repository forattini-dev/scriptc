'use strict';
// Map members on erased Maps (graphql hands Maps through untyped parameters):
// keys/values/entries iterate the live Map, forEach sees later entries.
const erased = [new Map([['z', [9]]]), new Map(), 1];
const group = erased[0];
console.log('size', group.size);
group.set('q', [7]);
console.log('keys', JSON.stringify([...group.keys()]));
console.log('spread', JSON.stringify([...group]));
const values = group.values();
group.set('late', [1, 2]);
console.log('values', JSON.stringify([...values]));
const entries = group.entries();
console.log('first', JSON.stringify(entries.next().value));
group.delete('q');
console.log('rest', JSON.stringify([...entries]));
const seen = [];
group.forEach(function (value, key, owner) {
  seen.push(key + ':' + value.length + ':' + (owner === group) + ':' + this.tag);
  if (key === 'z') group.set('added', []);
}, { tag: 'T' });
console.log('forEach', seen.join(' '));
const empty = erased[1];
console.log('empty', [...empty].length, [...empty.keys()].length, JSON.stringify(empty.get('x')));
try {
  group.forEach(42);
} catch (error) {
  console.log(error instanceof TypeError);
}
