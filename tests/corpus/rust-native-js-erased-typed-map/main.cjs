'use strict'
// JSDoc-typed Maps reached through erased option objects keep one store.
/** @param {{ counts?: Map<string, number>, ids?: Map<number, string> }} state */
function use (state) {
  const counts = state.counts
  counts?.set('a', 1)
  counts?.set('b', (counts?.get('a') ?? 0) + 1)
  const ids = state.ids
  ids?.set(-0, 'zero')
  return [
    counts?.get('b'), counts?.has('a'), counts?.get(1), counts?.has(true),
    counts?.delete('a'), counts?.delete('missing'), ids?.get(0), ids?.has(-0)
  ].join(',')
}
const counts = new Map([['seed', 9]])
const ids = new Map()
console.log(use({ counts, ids }), counts.size, [...counts.keys()].join(','), ids.get(0))
console.log(use({}))
/** @param {{ counts?: Map<string, number> }} state */
function reset (state) { state.counts?.clear(); return state.counts?.size }
console.log(reset({ counts }), counts.size)
