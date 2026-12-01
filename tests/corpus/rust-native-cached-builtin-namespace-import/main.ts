// Recker's WHOIS client caches `import(moduleName)` (with
// `const moduleName = 'node:net'`) in a module-level `Promise<any>` and
// destructures members later. The namespace crosses the Promise as a real
// object: ported members are callable values; members without a native value
// form throw JSR1031 when called (`node main.ts connect`).
let netModulePromise: Promise<any> | null = null;
let pathModulePromise: Promise<any> | null = null;

async function getNetModule() {
  if (!netModulePromise) {
    const moduleName = 'node:net';
    netModulePromise = import(moduleName);
  }
  return netModulePromise;
}
async function getPathModule() {
  if (!pathModulePromise) {
    const moduleName = 'node:path';
    pathModulePromise = import(moduleName);
  }
  return pathModulePromise;
}
async function main(): Promise<void> {
  const { basename, join } = await getPathModule();
  console.log(basename('/srv/whois/data.txt'), join('a', 'b'));
  const { isIP } = await getNetModule();
  console.log(isIP('192.0.2.1'), isIP('not-an-ip'), (await getNetModule()) === (await getNetModule()));
  if (process.argv[2] === 'connect') {
    try {
      const { createConnection } = await getNetModule();
      const socket = createConnection(43, '127.0.0.1');
      socket.destroy();
      console.log('connected');
    } catch (error) {
      console.log('connect', (error as { code?: string }).code, (error as Error).message);
    }
  }
}
main();
