// Promise.allSettled (grpc-js's DNS resolver, Recker's MCP discovery): waits
// for every entry, never rejects, and reports each outcome in input order.
const delay = (ms: number, value: string): Promise<string> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
const failAfter = (ms: number, message: string): Promise<string> =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));

async function main(): Promise<void> {
  const [a, aaaa] = await Promise.allSettled([delay(10, '10.0.0.1'), failAfter(1, 'ENODATA')]);
  console.log(a.status, a.status === 'fulfilled' ? a.value : '', aaaa.status, aaaa.status === 'rejected' ? (aaaa.reason as Error).message : '');
  const hosts = ['a.test', 'b.test', 'c.test'];
  const results = await Promise.allSettled(hosts.map((host, index) => (index === 1 ? failAfter(index, host) : delay(5 - index, host.toUpperCase()))));
  console.log(results.map((result) => (result.status === 'fulfilled' ? result.value : `x:${(result.reason as Error).message}`)).join(','));
  const empty = await Promise.allSettled([]);
  console.log(empty.length, JSON.stringify(await Promise.allSettled([1, Promise.resolve('two')])));
  const order: string[] = [];
  const settled = Promise.allSettled([Promise.reject(new Error('early'))]).then(() => order.push('settled'));
  order.push('sync');
  await settled;
  console.log(order.join('>'));
}
void main();
