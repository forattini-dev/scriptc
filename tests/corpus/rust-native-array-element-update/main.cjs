'use strict'
// css-select's findOne walks nested child lists with an index stack:
// `const elem = nodeStack[0][indexStack[0]++]`.
function findOne (test, nodes) {
  const nodeStack = [nodes]
  const indexStack = [0]
  for (;;) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (nodeStack.length === 1) return null
      nodeStack.shift()
      indexStack.shift()
      continue
    }
    const elem = nodeStack[0][indexStack[0]++]
    if (test(elem)) return elem.name
    if (elem.children.length > 0) {
      indexStack.unshift(0)
      nodeStack.unshift(elem.children)
    }
  }
}
const tree = [
  { name: 'a', children: [{ name: 'b', children: [] }, { name: 'c', children: [{ name: 'd', children: [] }] }] },
  { name: 'e', children: [] }
]
console.log(findOne((n) => n.name === 'd', tree), findOne((n) => n.name === 'e', tree), findOne(() => false, tree))
const counts = [5, 1]
const before = counts[1]--
const after = ++counts[0]
const mixed = [1, 'x']
mixed[0]++
mixed[1]++
console.log(before, after, counts.join(','), mixed.join(','), --counts[3], counts.length)
