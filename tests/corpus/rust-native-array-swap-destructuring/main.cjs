'use strict'
// socks' shuffleArray swaps elements with a destructuring assignment whose
// targets are element references.
function reverseInPlace (array) {
  for (let i = 0, j = array.length - 1; i < j; i++, j--) {
    [array[i], array[j]] = [array[j], array[i]]
  }
  return array
}
console.log(reverseInPlace([1, 2, 3, 4, 5]).join(','), reverseInPlace(['a', 'b']).join(','))
const order = []
const box = JSON.parse('{"x":1,"y":2}')
const key = (name) => { order.push(name); return name }
;[box[key('y')], box[key('x')]] = [box.x, box.y]
console.log(box.x, box.y, order.join(','))
const grid = [0, 0, 0]
const result = ([grid[2], grid[0]] = [7, 8])
console.log(grid.join(','), result.join(','))
