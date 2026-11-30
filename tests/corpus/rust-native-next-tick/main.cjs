'use strict'
// process.nextTick with extra arguments, ordering against promises and
// timers, and the non-function error (ssh2's SFTP stream close callbacks).
const order = []
function record(label, ...rest) { order.push(label + (rest.length ? ':' + rest.join('/') : '')) }
setTimeout(() => {
  record('timeout')
  console.log(order.join(' '))
}, 0)
Promise.resolve().then(() => record('promise'))
process.nextTick(record, 'tick', 1, 2)
process.nextTick(() => {
  record('tick2')
  process.nextTick(record, 'nested')
})
record('sync')
try {
  process.nextTick(5)
} catch (error) {
  console.log(error.code, error.message)
}
