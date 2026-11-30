// tuiuiu's terminal-focus module: a [getter, setter] signal read through a
// function whose JavaScript-inferred result is the reduced setter type.
function createSignal (initial) {
  let value = initial
  const getter = () => value
  const setter = (next) => { value = next }
  return [getter, setter]
}
const [focusedSignal, setFocusedSignal] = createSignal(true)
export function readTerminalFocus () { return focusedSignal() }
export function setTerminalFocus (focused) { setFocusedSignal(focused) }
