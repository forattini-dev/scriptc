// Recker's cache plugin base64-encodes bodies in chunks with
// `binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))`.
function encodeBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 4;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}
const body = new TextEncoder().encode('cache me, please!');
console.log(encodeBase64(body), encodeBase64(body) === Buffer.from(body).toString('base64'));
const codes = [72, 105];
console.log(String.fromCharCode(...codes), String.fromCharCode(33, ...codes, 33), String.fromCodePoint(...[0x1f600, 65]));
console.log(String.fromCharCode(...new Uint8Array([0xe9, 0x20, 0xff])).length, JSON.stringify(String.fromCharCode(...[])));
try {
  String.fromCodePoint(...[65, -1]);
} catch (error) {
  console.log((error as Error).name, (error as Error).message);
}
