'use strict';
// grpc-js's transport destructures header names from http2.constants when it
// loads; only opening a session needs the (unported) HTTP/2 machinery.
const http2 = require('node:http2');
const { HTTP2_HEADER_AUTHORITY, HTTP2_HEADER_CONTENT_TYPE, HTTP2_HEADER_METHOD, HTTP2_HEADER_PATH, HTTP2_HEADER_TE, HTTP2_HEADER_USER_AGENT } = http2.constants;
console.log(HTTP2_HEADER_AUTHORITY, HTTP2_HEADER_CONTENT_TYPE, HTTP2_HEADER_METHOD, HTTP2_HEADER_PATH, HTTP2_HEADER_TE, HTTP2_HEADER_USER_AGENT);
const { constants } = http2;
console.log(constants.NGHTTP2_CANCEL, constants.HTTP_STATUS_OK, constants.NGHTTP2_HCAT_REQUEST, constants.HTTP2_METHOD_GET);
console.log(Object.keys(constants).length, Object.keys(constants).includes('NGHTTP2_HCAT_REQUEST'), constants === http2.constants);
try {
  constants.HTTP_STATUS_OK = 201;
} catch (error) {
  console.log('readonly', error.name, constants.HTTP_STATUS_OK);
}
