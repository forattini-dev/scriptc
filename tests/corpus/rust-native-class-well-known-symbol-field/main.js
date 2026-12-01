// jose's JWKSMultipleMatchingKeys declares `[Symbol.asyncIterator];`: every
// instance gets an own, undefined property under that well-known symbol.
class JOSEError extends Error {
  static code = 'ERR_JOSE_GENERIC';
  code = 'ERR_JOSE_GENERIC';
  constructor(message, options) {
    super(message, options);
    this.name = this.constructor.name;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
class JWKSMultipleMatchingKeys extends JOSEError {
  [Symbol.asyncIterator];
  static code = 'ERR_JWKS_MULTIPLE_MATCHING_KEYS';
  code = 'ERR_JWKS_MULTIPLE_MATCHING_KEYS';
  constructor(message = 'multiple matching keys found in the JSON Web Key Set', options) {
    super(message, options);
  }
}
const error = new JWKSMultipleMatchingKeys();
console.log(error.name, error.code, JWKSMultipleMatchingKeys.code, error.message);
console.log(Symbol.asyncIterator in error, error[Symbol.asyncIterator], error instanceof JOSEError);
