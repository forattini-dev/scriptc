// raffel's fs-routes loader: an oversized CommonJS dependency reached only
// through import() is not compiled natively; importing it rejects with JSR1031
// when it runs, and the rest of the program is unaffected.
import { load } from './loader.cjs';
async function loadInferrer() {
  const { describe } = await import('./inferrer.mjs');
  return describe();
}
// raffel's `outputInferrer ??= import(...).then(module => module.create())`.
let inferrer;
function getInferrer() {
  inferrer ??= import('./inferrer.mjs').then((module) => module.describe());
  return inferrer;
}
console.log('start');
if (process.argv[2] === 'load') {
  loadInferrer().then(
    (value) => console.log(value),
    (error) => console.log('rejected', error.code),
  );
}
if (process.argv[2] === 'require') {
  console.log(load());
}
if (process.argv[2] === 'then') {
  getInferrer().then(
    (value) => console.log(value),
    (error) => console.log('rejected', error.code),
  );
}
