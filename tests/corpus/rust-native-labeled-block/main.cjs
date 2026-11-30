'use strict'
// Labeled non-loop statements left by `break <label>`: Emscripten's
// `a: { try { grow(); var f = 1; break a } catch (l) {} f = void 0 }`
// plus the jump interactions around them.
function grow(fail) {
  var f
  a: {
    try {
      if (fail) throw new Error('no memory')
      f = 1
      break a
    } catch (l) {}
    f = void 0
  }
  return f
}
console.log(grow(false), grow(true))

function crossing(limit) {
  var seen = []
  for (var i = 0; i < 6; i++) {
    block: {
      if (i % 2) continue
      if (i > limit) break
      if (i === 2) break block
      seen.push('body' + i)
    }
    seen.push('after' + i)
  }
  return seen.join(',')
}
console.log(crossing(10))
console.log(crossing(3))

function nested(x) {
  var log = []
  outer: {
    inner: {
      if (x === 0) break inner
      if (x === 1) break outer
      log.push('inner')
    }
    log.push('outer')
    switch (x) {
      case 2:
        log.push('two')
        break
      default:
        if (x === 3) break outer
        log.push('default')
    }
    log.push('end')
  }
  return log.join(' ')
}
console.log(JSON.stringify([nested(0), nested(1), nested(2), nested(3), nested(4)]))

function loopsInside() {
  var out = []
  found: {
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        if (r * c === 2) {
          out.push('hit ' + r + ',' + c)
          break found
        }
        if (c === r) break
      }
    }
    out.push('missed')
  }
  return out.join(';')
}
console.log(loopsInside())

function finallyRuns() {
  var steps = []
  done: {
    try {
      steps.push('try')
      break done
    } finally {
      steps.push('finally')
    }
  }
  steps.push('after')
  return steps.join('>')
}
console.log(finallyRuns())

async function asyncBlock(flag) {
  var value = 'start'
  check: {
    await null
    if (flag) break check
    value = 'unbroken'
  }
  return value
}

function* generatorBlock() {
  gen: {
    yield 1
    break gen
  }
  yield 2
}

asyncBlock(true).then(function (a) {
  return asyncBlock(false).then(function (b) {
    console.log('async', a, b, Array.from(generatorBlock()).join(''))
  })
})
