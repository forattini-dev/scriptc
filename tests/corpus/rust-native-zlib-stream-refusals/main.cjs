'use strict'
// undici's fetch builds streaming decoders only for compressed responses; the
// module must load, and the decoders are reached only through that branch.
const zlib = require('node:zlib')
function decoders (codings) {
  const out = []
  for (const coding of codings) {
    if (coding === 'gzip') out.push(zlib.createGunzip({ flush: zlib.constants.Z_SYNC_FLUSH }))
    else if (coding === 'br') out.push(zlib.createBrotliDecompress({ flush: zlib.constants.BROTLI_OPERATION_FLUSH }))
    else if (coding === 'zstd') out.push(zlib.createZstdDecompress({ flush: zlib.constants.ZSTD_e_continue }))
    else if (coding === 'gzip-out') out.push(zlib.createGzip({}))
    else if (coding === 'unzip') out.push(zlib.createUnzip({}))
    else if (coding === 'br-out') out.push(zlib.createBrotliCompress({}))
    else if (coding === 'zstd-out') out.push(zlib.createZstdCompress({}))
  }
  return out
}
console.log(decoders([]).length, decoders(['identity']).length)
console.log(zlib.constants.Z_SYNC_FLUSH, zlib.constants.BROTLI_OPERATION_FLUSH)
const { constants } = require('zlib')
console.log(zlib.constants === constants, typeof zlib.constants.ZSTD_e_end)
