'use strict'
// undici's request body writer: `setImmediate(onFinished, body.errored)`;
// arguments are captured at call time and passed to the callback.
const order = []
function onFinished(err, extra) { order.push(`finished:${err}:${extra}`) }
const body = { errored: null }
setImmediate(onFinished, body.errored, 'x')
body.errored = 'late'
setImmediate(() => order.push('plain'))
process.nextTick(() => order.push('tick'))
Promise.resolve().then(() => order.push('promise'))
setImmediate((a, b) => {
  order.push(`sum:${a + b}`)
  console.log(order.join(' '))
}, 2, 3)
