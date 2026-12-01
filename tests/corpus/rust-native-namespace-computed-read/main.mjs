// zod's hash(): `core.regexes[format]` looks up a format regex by a computed
// name in a re-exported module namespace.
import * as core from './core.mjs';
function hash(alg, params) {
  const enc = params?.enc ?? 'hex';
  const format = `${alg}_${enc}`;
  const regex = core.regexes[format];
  if (!regex) throw new Error(`Unrecognized hash format: ${format}`);
  return regex;
}
console.log(hash('md5').test('0'.repeat(32)), hash('sha256').source.length, core.regexes['hostname'].test('a.b'));
try {
  hash('sha1', { enc: 'base64' });
} catch (error) {
  console.log(error.message);
}
console.log(core.version, typeof core.regexes.md5_hex);
