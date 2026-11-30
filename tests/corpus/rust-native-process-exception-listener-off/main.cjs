'use strict'
// tuiuiu's cursor utilities register named process listeners and remove
// them again: after removal only the remaining listener observes errors.
let uncaughtHandler = null
let rejectionHandler = null
function register () {
  uncaughtHandler = (error) => console.log('handled', error.message)
  rejectionHandler = function (reason) { console.log('rejection', reason.message) }
  process.on('uncaughtException', uncaughtHandler)
  process.on('unhandledRejection', rejectionHandler)
}
function unregister () {
  if (uncaughtHandler) process.off('uncaughtException', uncaughtHandler)
  if (rejectionHandler) process.removeListener('unhandledRejection', rejectionHandler)
  uncaughtHandler = null
  rejectionHandler = null
}
register()
setTimeout(() => { throw new Error('first') }, 1)
setTimeout(() => { Promise.reject(new Error('lost promise')) }, 5)
setTimeout(() => {
  unregister()
  console.log('removed')
  process.on('uncaughtException', (error) => console.log('replacement', error.message))
  setTimeout(() => { throw new Error('second') }, 1)
}, 20)
