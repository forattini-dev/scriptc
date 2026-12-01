// Recker's client converts a fetch body with
// `const { Readable } = await import('stream')`. Ported members destructure
// natively; `Readable` (no native value form) rejects with JSR1031 when the
// import settles (`node main.ts reach`).
async function toNodeStream(reach: boolean): Promise<string> {
  const { basename } = await import('node:path');
  if (!reach) {
    return basename('/srv/body.bin');
  }
  const { Readable } = await import('stream');
  return typeof Readable.fromWeb;
}
toNodeStream(process.argv[2] === 'reach').then(
  (value) => console.log('resolved', value),
  (error: unknown) => console.log('rejected', (error as { code?: string }).code, error instanceof Error ? error.message : typeof error),
);
