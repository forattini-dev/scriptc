'use strict'
// undici's snapshot recorder takes the timer functions from node:timers; each
// step starts the next so the output order never depends on timer resolution.
const { setTimeout, clearTimeout, setInterval: every, clearInterval, setImmediate } = require('node:timers')
const timers = require('timers')
const cancelled = setTimeout(() => console.log('never'), 1)
clearTimeout(cancelled)
setImmediate((label) => {
  console.log('immediate', label)
  let ticks = 0
  const interval = every(() => {
    ticks += 1
    if (ticks === 3) {
      clearInterval(interval)
      console.log('interval done', ticks)
      const debounce = setTimeout(() => {
        console.log('debounced')
        timers.setTimeout(() => console.log('namespace timer'), 1)
        const stopped = timers.setInterval(() => console.log('never either'), 1)
        timers.clearInterval(stopped)
      }, 5)
      debounce.refresh()
    }
  }, 2)
}, 'first')
