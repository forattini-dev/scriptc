class Signal {
  constructor (value) { this._value = value }
  get value () { return this._value }
  set value (next) { this._value = next }
}
export function createSignal (initial) {
  const signal = new Signal(initial)
  const getter = () => signal.value
  const setter = (value) => { signal.value = typeof value === 'function' ? value(signal.value) : value }
  return [getter, setter]
}
