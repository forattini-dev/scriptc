'use strict'
// undici's HTTP/2 response handler:
// `const { [HTTP2_HEADER_STATUS]: statusCode, ...realHeaders } = headers`.
const HTTP2_HEADER_STATUS = ':status'
function onResponse(headers) {
  const { [HTTP2_HEADER_STATUS]: statusCode, ...realHeaders } = headers
  return `${statusCode} ${JSON.stringify(realHeaders)} ${HTTP2_HEADER_STATUS in realHeaders}`
}
const headers = JSON.parse('{":status":"200","content-type":"text/plain","x-id":"7"}')
console.log(onResponse(headers), Object.keys(headers).length)
console.log(onResponse(JSON.parse('{"only":"one"}')))
