'use strict'
// ssh2's getCompatFlags over `[string | RegExp, number]` rows: mixed-row
// array literals and `flags |= rule[1]` on the resulting element union.
function rule(i) { return i ? [/^Open/, 4] : ['Cisco', 1] }
let flags = 0
for (let i = 0; i < 2; i++) {
  const r = rule(i)
  flags |= r[1]
}
console.log(flags)
const COMPAT_CHECKS = [
  ['Cisco-1.25', 1],
  [/^Cisco-1[.]/, 8],
  [/^[0-9.]+$/, 2],
]
function getCompatFlags(software) {
  let result = 0
  for (const check of COMPAT_CHECKS) {
    if (typeof check[0] === 'string') {
      if (software === check[0]) result |= check[1]
    } else if (check[0].test(software)) {
      result |= check[1]
    }
  }
  return result
}
console.log(getCompatFlags('Cisco-1.25'), getCompatFlags('1.0'), getCompatFlags('OpenSSH_9.6'))
const matcher = COMPAT_CHECKS[1][0]
console.log(typeof matcher.test, matcher.test === COMPAT_CHECKS[2][0].test, matcher.source)
