// Recker's cache memory limits compute a heap ratio from
// `process.memoryUsage().heapUsed` and `v8.getHeapStatistics().heap_size_limit`.
// `v8.getHeapStatistics` keeps its existing native process snapshot;
// `process.memoryUsage` (V8 heap figures, no cross-platform native source)
// throws JSR1031 natively (`node main.ts heap`). Other process data works.
import v8 from 'node:v8';

function heapRatio(): string {
  try {
    const heapStats = v8.getHeapStatistics();
    const { heapUsed } = process.memoryUsage();
    const heapLimit = heapStats?.heap_size_limit ?? 0;
    return heapLimit > 0 && heapUsed / heapLimit < 1 ? 'ratio ok' : 'ratio unknown';
  } catch (error) {
    return `heap ${(error as { code?: string }).code} ${(error as Error).message}`;
  }
}
console.log('pid', typeof process.pid, typeof v8);
if (process.argv[2] === 'heap') {
  console.log(heapRatio());
  try {
    console.log(typeof process.memoryUsage().rss);
  } catch (error) {
    console.log('usage', (error as { code?: string }).code, (error as Error).message);
  }
}
