'use strict'
// Subclasses without their own constructor (or with super(...arguments))
// inside a factory scope whose classes capture that scope's bindings.
const make = (() => {
  const TAG = 'tag'
  class Base {
    constructor(name) { this.name = `${TAG}:${name}` }
  }
  class Implicit extends Base {
    describe() { return `${TAG}/${this.name}` }
  }
  class Forward extends Base {
    constructor() {
      super(...arguments)
      this.kind = TAG
    }
  }
  return (name) => [new Implicit(name).describe(), new Forward(name).kind]
})()
console.log(make('x').join(' '))
