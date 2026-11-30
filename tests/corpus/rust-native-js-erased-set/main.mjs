// zod's lazily created check bags: `bag.patterns ?? (bag.patterns = new Set())`
// on an erased object, then add/has/size through the dynamic slot.
const bag = {}
function attach(pattern) {
  bag.patterns ?? (bag.patterns = new Set())
  bag.patterns.add(pattern)
}
attach('a')
attach('b')
attach('a')
const seen = []
for (const pattern of bag.patterns) seen.push(pattern)
console.log(bag.patterns.size, bag.patterns.has('b'), bag.patterns.has('c'), seen.join(','), bag.patterns.delete('a'), bag.patterns.size)
const index = {}
index.names ??= new Map()
index.names.set('x', 1)
console.log(index.names.get('x'), index.names.size)
