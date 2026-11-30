// Recker's loadUndici: a module promise cached in a module-level `any` slot,
// imported through a constant specifier, then read by member.
let modulePromise: Promise<any> | null = null;

async function loadLib() {
  if (!modulePromise) {
    const moduleName = './lib.cjs';
    modulePromise = import(moduleName);
  }
  return modulePromise;
}

async function main(): Promise<void> {
  const lib = await loadLib();
  const again = await loadLib();
  const Socket = lib.WebSocket as new (url: string) => { url: string };
  const agent = new lib.ProxyAgent('http://proxy.test');
  console.log(new Socket('ws://a.test').url, agent.url, lib.version, lib === again);
}
void main();
