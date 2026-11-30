// `performance` imported from perf_hooks (both specifiers) is the global
// performance object: recker's transport imports it to time requests.
import { performance } from 'perf_hooks';
import { performance as timing } from 'node:perf_hooks';

const store = { requestStartTime: 0 };
function start(): void {
  if (store.requestStartTime === 0) {
    store.requestStartTime = performance.now();
  }
}
start();
const elapsed = timing.now() - store.requestStartTime;
console.log(store.requestStartTime > 0, elapsed >= 0, typeof performance.now());
