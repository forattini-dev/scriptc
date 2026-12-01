// Recker's DNS toolkit builds `new Resolver()` from node:dns for a custom
// server. The Resolver class is not ported natively: constructing it throws
// JSR1031 when it runs (`node main.ts custom`); the default dns.promises path
// keeps working.
import { promises as dnsPromises, Resolver } from 'node:dns';

function getResolver(server?: string): string {
  if (!server) {
    return typeof dnsPromises.lookup;
  }
  try {
    const resolver = new Resolver();
    resolver.setServers([server]);
    return typeof resolver.resolve4;
  } catch (error) {
    return `resolver ${(error as { code?: string }).code} ${(error as Error).message}`;
  }
}
console.log('default', getResolver(), typeof Resolver);
if (process.argv[2] === 'custom') {
  console.log(getResolver('1.1.1.1:53'));
}
