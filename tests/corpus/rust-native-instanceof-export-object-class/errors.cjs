'use strict';
// undici exposes its error classes through an `errors` export object.
class UndiciError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UndiciError';
    this.code = 'UND_ERR';
  }
}
class ConnectTimeoutError extends UndiciError {
  constructor(message) {
    super(message || 'Connect Timeout Error');
    this.name = 'ConnectTimeoutError';
    this.code = 'UND_ERR_CONNECT_TIMEOUT';
  }
}
class HeadersTimeoutError extends UndiciError {
  constructor(message) {
    super(message || 'Headers Timeout Error');
    this.name = 'HeadersTimeoutError';
    this.code = 'UND_ERR_HEADERS_TIMEOUT';
  }
}
exports.errors = { UndiciError, ConnectTimeoutError, HeadersTimeoutError };
exports.notAClass = 42;
