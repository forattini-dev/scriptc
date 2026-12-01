// Recker's RequestPromise.write: Promise.all over builtin dynamic imports,
// destructured from the resulting heterogeneous tuple. Members without a
// native value form reject the import with JSR1031 (`main.ts unported`).
import { createHash } from 'node:crypto';
class Saver {
  async write(path: string): Promise<string> {
    const [{ basename, extname }, { join }] = await Promise.all([
      import('node:path'),
      import('node:path/posix'),
    ]);
    const digest = createHash('sha256').update(path).digest('hex').slice(0, 8);
    return `${basename(path)}|${extname(path)}|${join('out', basename(path))}|${digest}`;
  }
  async stream(path: string): Promise<string> {
    const [{ createWriteStream }, { format }] = await Promise.all([import('node:fs'), import('node:util')]);
    return typeof createWriteStream + typeof format + path;
  }
}
async function main(): Promise<void> {
  const saver = new Saver();
  console.log(await saver.write('/tmp/report.json'));
  console.log(await saver.write('notes.txt'));
  if (process.argv[2] === 'unported') {
    await saver.stream('x').then(
      (value) => console.log(value),
      (error: unknown) => console.log('rejected', (error as { code?: string }).code, error instanceof Error ? error.message : typeof error),
    );
  }
}
void main();
