// Recker's GeoIP loader converts a fetch body with `Readable.fromWeb(body)`.
// Node's stream state machine is not ported natively: the adapter throws
// JSR1031 when it runs (`node main.ts convert`).
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

console.log('loaded');
if (process.argv[2] === 'convert') {
  try {
    const body: unknown = {};
    const node = Readable.fromWeb(body as any);
    console.log(typeof node.pipe);
  } catch (error) {
    console.log('convert', (error as { code?: string }).code, (error as Error).message);
  }
  (async () => {
    try {
      await pipeline({} as any, {} as any);
      console.log('piped');
    } catch (error) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const failure: any = error;
      console.log('pipeline', failure.code, failure.message);
    }
  })();
}
