'use strict'
// tuiuiu's SplitBox pads columns with `Array(padding).fill(emptyLine)`, where
// `padding` derives from a parameter some callers omit.
function valignLines (lines, height, width, valign = 'top') {
  if (lines.length >= height) return lines.slice(0, height)
  const emptyLine = ' '.repeat(width)
  const padding = height - lines.length
  switch (valign) {
    case 'middle': {
      const topPad = Math.floor(padding / 2)
      return [...Array(topPad).fill(emptyLine), ...lines, ...Array(padding - topPad).fill(emptyLine)]
    }
    case 'bottom':
      return [...Array(padding).fill(emptyLine), ...lines]
    default:
      return [...lines, ...Array(padding).fill(emptyLine)]
  }
}
console.log(JSON.stringify(valignLines(['a'], 4, 2, 'middle')))
console.log(JSON.stringify(valignLines(['a', 'b'], 3, 1, 'bottom')))
console.log(JSON.stringify(valignLines(['a'], 2, 3)))
try {
  valignLines(['a', 'b'], undefined, 1)
} catch (error) {
  console.log(error.name, error.message)
}
