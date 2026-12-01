const isObjectLike = (value) => typeof value === 'object' && value !== null;
export function isObject(input) {
  return isObjectLike(input) && Object.prototype.toString.call(input) === '[object Object]';
}
export const isJWK = (key) => isObject(key) && typeof key.kty === 'string';
export const isSecretJWK = (key) => key.kty === 'oct' && typeof key.k === 'string';
export const receiver = () => typeof this;
