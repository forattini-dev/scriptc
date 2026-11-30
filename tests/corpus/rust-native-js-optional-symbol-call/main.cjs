'use strict'
// undici's unwrap-handler controller: `this[kResume]?.()` on a symbol-keyed
// class field that starts as null.
const kResume = Symbol('resume')
class Controller {
  #paused = false;
  [kResume] = null;
  pause () { this.#paused = true }
  resume () {
    if (this.#paused) {
      this.#paused = false
      return this[kResume]?.('now')
    }
    return 'running'
  }
}
const controller = new Controller()
controller.pause()
console.log(controller.resume())
controller.pause()
controller[kResume] = function (when) { return `resumed ${when} ${this === controller}` }
console.log(controller.resume(), controller.resume())
