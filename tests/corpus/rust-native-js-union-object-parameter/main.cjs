'use strict'
// undici's buildConnector: an object-pattern parameter whose documented type
// is a union of option shapes, destructured with a rest element.
/**
 * @param {{ socketPath: string, timeout?: number } | { host: string, port: number, timeout?: number }} options
 */
function buildConnector ({ socketPath, timeout, ...opts }) {
  const target = socketPath ? `ipc:${socketPath}` : `tcp:${opts.host}:${opts.port}`
  return `${target} timeout=${timeout ?? 10000} rest=${Object.keys(opts).join(',')}`
}
console.log(buildConnector({ socketPath: '/tmp/s.sock' }))
console.log(buildConnector({ host: 'example.com', port: 443, timeout: 5 }))
try {
  buildConnector(JSON.parse('null'))
} catch (error) {
  console.log(error.name)
}
