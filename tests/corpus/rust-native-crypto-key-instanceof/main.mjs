// jose's isCryptoKey: a toStringTag check, then `instanceof CryptoKey` in a try.
const isCryptoKey = (key) => {
  if (key?.[Symbol.toStringTag] === 'CryptoKey') return true;
  try {
    return key instanceof CryptoKey;
  } catch {
    return false;
  }
};
const isKeyObject = (key) => key?.[Symbol.toStringTag] === 'KeyObject';
const secret = new TextEncoder().encode('secret');
console.log(isCryptoKey(secret), isCryptoKey(undefined), isCryptoKey({}), isKeyObject(secret), typeof CryptoKey);
try {
  new CryptoKey();
} catch (error) {
  console.log('construct throws', error instanceof Error);
}
console.log(Object.prototype.toString.call(secret), new Int32Array(2)[Symbol.toStringTag], Object.prototype.toString.call(new Float64Array(1)), Buffer.from('x')[Symbol.toStringTag]);
