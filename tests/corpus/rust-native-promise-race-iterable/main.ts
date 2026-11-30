// Recker's HLS downloader keeps a Map of in-flight segment downloads and
// waits with `await Promise.race(pending.values())`.
interface Completed {
  index: number;
  data: string;
}
function download(index: number, delay: number): Promise<Completed> {
  return new Promise((resolve) => setTimeout(() => resolve({ index, data: `seg${index}` }), delay));
}
async function downloadAll(delays: number[], concurrency: number): Promise<string[]> {
  const pending = new Map<number, Promise<Completed>>();
  const results = new Map<number, string>();
  const order: number[] = [];
  let next = 0;
  while (next < delays.length || pending.size > 0) {
    while (next < delays.length && pending.size < concurrency) {
      pending.set(next, download(next, delays[next]));
      next++;
    }
    if (pending.size > 0) {
      const completed = await Promise.race(pending.values());
      pending.delete(completed.index);
      results.set(completed.index, completed.data);
      order.push(completed.index);
    }
  }
  return [order.join(','), [...results.keys()].sort().map((key) => results.get(key)).join(' ')];
}
async function main(): Promise<void> {
  console.log((await downloadAll([30, 5, 15, 1], 2)).join(' | '));
  const mixed = new Set<Promise<string> | string>([new Promise<string>((resolve) => setTimeout(() => resolve('slow'), 5)), 'instant']);
  console.log(await Promise.race(mixed));
}
main();
