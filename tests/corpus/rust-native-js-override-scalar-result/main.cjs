'use strict'
// undici's dispatchers: `Dispatcher#dispatch` is documented as returning a
// boolean; `DispatcherBase#dispatch` returns its kDispatch hook's result.
const kDispatch = Symbol('dispatch')
class Dispatcher {
  /**
   * @param {object} opts
   * @param {object} handler
   * @returns {boolean}
   */
  dispatch (opts, handler) { return false }
}
class DispatcherBase extends Dispatcher {
  constructor (needDrain) { super(); this.needDrain = needDrain }
  [kDispatch] (opts) { return opts.drain ?? this.needDrain }
  dispatch (opts, handler) {
    try {
      return this[kDispatch](opts, handler)
    } catch (err) {
      handler.onError(err)
      return false
    }
  }
}
// SnapshotAgent: an override returning a Promise or undefined by mode.
class SnapshotAgent extends Dispatcher {
  constructor (mode) { super(); this.mode = mode }
  async #load (opts) { return `loaded:${opts.drain === true}` }
  dispatch (opts, handler) {
    if (this.mode === 'playback') return this.#load(opts)
    if (this.mode === 'missing') return
    return true
  }
}
const dispatchers = [new Dispatcher(), new DispatcherBase(true), new DispatcherBase(false), new SnapshotAgent('record'), new SnapshotAgent('missing')]
const plain = JSON.parse('{}')
const draining = JSON.parse('{"drain":true}')
const handler = JSON.parse('{}')
console.log(dispatchers.map((d) => d.dispatch(plain, handler)).join(','))
console.log(new DispatcherBase(false).dispatch(draining, handler))
const pending = new SnapshotAgent('playback').dispatch(draining, handler)
console.log(pending instanceof Promise)
pending.then((value) => console.log(value))
// RetryAgent: JSDoc-typed override parameters, reached through the base.
class RetryAgent extends Dispatcher {
  /**
   * @param {{ path: string }} opts
   * @param {{ onError?: (err: Error) => void }} handler
   * @returns {boolean}
   */
  dispatch (opts, handler) { return opts.path.length > 1 && typeof handler === 'object' }
}
const agents = [new RetryAgent(), new Dispatcher()]
console.log(agents.map((agent) => agent.dispatch(JSON.parse('{"path":"/x"}'), handler)).join(','))
