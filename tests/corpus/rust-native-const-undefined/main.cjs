'use strict'
// `const dictionary = undefined` locals (ssh2's zlib Zlib constructor).
function init(level, dictionary) {
  return `${level}:${dictionary === undefined}`
}
class Zlib {
  constructor(mode) {
    const level = -1
    const dictionary = undefined
    this.mode = mode
    this.state = init(level, dictionary)
  }
}
console.log(new Zlib(2).state)
