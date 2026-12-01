// jose's check_key_type calls arrow-function exports through a namespace
// import (`jwk.isJWK(key)`); an arrow never observes the namespace as `this`.
import * as jwk from './type_checks.mjs';
const symmetric = (key) => {
  if (key instanceof Uint8Array) return 'bytes';
  if (jwk.isJWK(key)) return jwk.isSecretJWK(key) ? 'secret-jwk' : 'other-jwk';
  return 'unknown';
};
console.log(symmetric(new Uint8Array(1)), symmetric({ kty: 'oct', k: 'abc' }), symmetric({ kty: 'RSA' }), symmetric(null), jwk.receiver());
