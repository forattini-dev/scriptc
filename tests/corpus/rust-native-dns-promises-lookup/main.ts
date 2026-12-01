// Recker's timing connector resolves with
// `await dns.lookup(hostname, { family: 4 })` from `node:dns/promises`.
// IP literals resolve without the network. `all: true` throws JSR1031 natively
// (`node main.ts all`).
import dns from 'node:dns/promises';
import { lookup } from 'node:dns/promises';

async function main(): Promise<void> {
  const v4 = await dns.lookup('127.0.0.1', { family: 4 });
  console.log('v4', v4.address, v4.family);
  const v6 = await lookup('::1', { family: 6 });
  console.log('v6', v6.address, v6.family);
  const plain = await lookup('10.0.0.7');
  console.log('plain', plain.address, plain.family, Object.keys(plain).join(','));
  try {
    await lookup('127.0.0.1', { family: 5 as 4 });
  } catch (error) {
    console.log('family', (error as { code?: string }).code, (error as Error).message);
  }
  if (process.argv[2] === 'all') {
    try {
      const all = await lookup('127.0.0.1', { family: 4, all: true });
      console.log('all', all.length);
    } catch (error) {
      console.log('all', (error as { code?: string }).code, (error as Error).message);
    }
  }
}
main();
