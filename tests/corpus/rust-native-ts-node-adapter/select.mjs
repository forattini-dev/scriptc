// A css-select-style engine: walks nodes only through the adapter it gets.
// It asks the adapter which nodes are tags before reading their attributes
// (passing a text node to a TypeScript function typed for elements is a
// known divergence, recorded in the dogfood handoff).
export function selectIds (adapter, roots) {
  const found = []
  const visit = (nodes) => {
    for (const node of nodes) {
      if (!adapter.isTag(node)) continue
      const id = adapter.getAttributeValue(node, 'id')
      if (id !== undefined) found.push(`${adapter.getName(node)}#${id}`)
      visit(adapter.getChildren(node) ?? [])
    }
  }
  visit(roots)
  return found.join(' ')
}
