'use strict';
// grpc-js's server-interceptors merge header objects keyed by computed
// constants with nested Object.assign({}, ...).
const STATUS = ':status';
const CONTENT_TYPE = 'content-type';
const GRPC_ACCEPT_ENCODING_HEADER = 'grpc-accept-encoding';
const GRPC_ENCODING_HEADER = 'grpc-encoding';
const defaultCompressionHeaders = {
  [GRPC_ACCEPT_ENCODING_HEADER]: 'identity,deflate,gzip',
  [GRPC_ENCODING_HEADER]: 'identity',
};
const defaultResponseHeaders = {
  [STATUS]: 200,
  [CONTENT_TYPE]: 'application/grpc+proto',
};
function respond(custom) {
  const headers = Object.assign(Object.assign(Object.assign({}, defaultResponseHeaders), defaultCompressionHeaders), custom);
  return headers;
}
const first = respond(null);
const second = respond({ 'x-trace': 'abc', [STATUS]: 204 });
console.log(JSON.stringify(first), JSON.stringify(second));
console.log(first === defaultResponseHeaders, Object.keys(defaultResponseHeaders).length, second[STATUS]);
