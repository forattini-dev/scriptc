// raffel's docs UI: `const require = createRequire(import.meta.url)` and
// `require('typescript')` inside a try block. Literal requests resolve from
// this module like `require`; a missing module throws MODULE_NOT_FOUND.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

function transpile(source) {
  try {
    const dep = require('./dep.cjs');
    return dep.transpile(source);
  } catch (error) {
    return 'require failed ' + error.code;
  }
}

console.log(transpile('let x: number = 1'));
if (process.argv[2] !== 'transpile-only') {
  others();
}
function others() {
  console.log(require('./dep.cjs') === require('./dep.cjs'), require('./dep.cjs').loads);
  const path = require('node:path');
  console.log(path.basename('/a/b/c.txt'), typeof require('fs').readFileSync);
  for (const name of ['./missing.cjs', './also-' + 'missing.cjs']) {
    try {
      require(name);
    } catch (error) {
      console.log(name, error.code);
    }
  }
}
