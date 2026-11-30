'use strict'
// ssh2's getCompatFlags: flags accumulated from `[string | RegExp, number]`
// rules with `flags |= rule[1]`.
const { COMPAT_CHECKS } = require('./constants.cjs')
function getCompatFlags(header) {
  const software = header.versions.software
  let flags = 0
  for (const rule of COMPAT_CHECKS) {
    if (typeof rule[0] === 'string') {
      if (software === rule[0])
        flags |= rule[1]
    } else if (rule[0].test(software)) {
      flags |= rule[1]
    }
  }
  return flags
}
for (const software of ['Cisco-1.25', 'OpenSSH_5.3', '1.2.3', 'OpenSSH_9.6']) {
  console.log(software, getCompatFlags({ versions: { software } }))
}
const pattern = COMPAT_CHECKS[1][0]
console.log(pattern.source, pattern.flags, pattern.test(42), COMPAT_CHECKS[2][0].test(1.5))
