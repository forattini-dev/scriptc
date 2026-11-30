'use strict'
// ssh2's protocol/constants.js shape: compatibility rules exported from a module.
module.exports = {
  COMPAT: { BAD_DHGEX: 1, OLD_EXIT: 2, DYN_RPORT_BUG: 4, BUG_DHGEX_LARGE: 8 },
}
const { COMPAT } = module.exports
module.exports.COMPAT_CHECKS = [
  ['Cisco-1.25', COMPAT.BAD_DHGEX],
  [/^Cisco-1[.]/, COMPAT.BUG_DHGEX_LARGE],
  [/^[0-9.]+$/, COMPAT.OLD_EXIT],
  [/^OpenSSH_5[.][0-9]+/, COMPAT.DYN_RPORT_BUG],
]
