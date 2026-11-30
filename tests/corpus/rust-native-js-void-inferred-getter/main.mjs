import { readTerminalFocus, setTerminalFocus } from './focus.mjs'
// motion-runtime: `focused` defaults to the inferred `void` getter result.
function getTargetFrameMs (focused = readTerminalFocus()) {
  return focused ? 1000 / 60 : 1000 / 4
}
console.log(getTargetFrameMs(), getTargetFrameMs(false))
setTerminalFocus(false)
console.log(getTargetFrameMs(), getTargetFrameMs(true))
