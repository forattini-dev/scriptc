// An optional dependency loaded through a non-literal dynamic import: the
// module namespace type (an `export =` class) is only a static view of a
// dynamically loaded value, mirroring recker's requireOptional/loadSFTP.
import type Client from 'scriptc-missing-optional';
import type { ConnectOptions } from 'scriptc-missing-optional';

class MissingDependencyError extends Error {
  readonly packageName: string;
  constructor(packageName: string) {
    super(`Missing optional dependency: ${packageName}`);
    this.packageName = packageName;
    this.name = 'MissingDependencyError';
  }
}

async function requireOptional<T = unknown>(packageName: string): Promise<T> {
  try {
    const mod = await import(packageName);
    return mod as T;
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err.code === 'ERR_MODULE_NOT_FOUND' || err.code === 'MODULE_NOT_FOUND') {
      throw new MissingDependencyError(packageName);
    }
    throw error;
  }
}

async function load(): Promise<typeof import('scriptc-missing-optional')> {
  return requireOptional<typeof import('scriptc-missing-optional')>('scriptc-missing-optional');
}

class Wrapper {
  private client!: Client;
  private initialized = false;

  async connect(options: ConnectOptions): Promise<string> {
    if (!this.initialized) {
      const ClientClass = await load();
      this.client = new (ClientClass as any).default();
      this.initialized = true;
    }
    await this.client.connect(options);
    return 'connected';
  }
}

async function highlighted(code: string): Promise<string> {
  const greeter = await requireOptional<{ highlight(code: string): string; version?: string }>('scriptc-optional-greeter');
  return `${greeter.highlight(code)} v${greeter.version}`;
}

async function installedClient(): Promise<string> {
  const ClientModule = await requireOptional<typeof import('scriptc-missing-optional')>('scriptc-optional-client');
  const client = new (ClientModule as any).default();
  return await client.connect({ host: 'installed.test' });
}

// `return` of an erased call result adopts the promise it produces.
async function installedClientDirect(): Promise<string> {
  const ClientModule = await requireOptional<typeof import('scriptc-missing-optional')>('scriptc-optional-client');
  const client = new (ClientModule as any).default();
  return client.connect({ host: 'direct.test' });
}

async function requireOptionalMany(packages: string[]): Promise<string[]> {
  const loaded: string[] = [];
  for (const pkg of packages) {
    try {
      await requireOptional(pkg);
      loaded.push(`${pkg}: loaded`);
    } catch (error) {
      loaded.push(`${pkg}: ${error instanceof MissingDependencyError ? 'missing' : 'failed'}`);
    }
  }
  return loaded;
}

// Never called: contributes no specifiers.
export async function unusedLoader(names: string[]): Promise<void> {
  for (const name of names) await requireOptional(name);
}

async function main(): Promise<void> {
  await new Wrapper()
    .connect({ host: 'example.test' })
    .then(console.log, (error: Error) => console.log(error.name, error.message));
  console.log(await highlighted('x = 1'));
  console.log(await installedClient());
  console.log(await installedClientDirect());
  const again = await requireOptional<{ version?: string }>('scriptc-optional-greeter');
  console.log('cached version', again.version);
  console.log((await requireOptionalMany(['scriptc-optional-greeter', 'scriptc-missing-two'])).join(' | '));
}

main();
