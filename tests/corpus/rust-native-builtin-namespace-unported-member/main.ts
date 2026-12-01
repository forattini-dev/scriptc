// Constant-named builtin imports (Recker's websocket pipe fallback): ported
// members keep their native lowering; an unported member read or call throws
// JSR1031 only when that code runs (`node main.ts reach` takes that branch).
async function pipe(reach: boolean): Promise<string> {
  const pathModuleName = 'node:path';
  const streamModuleName = 'node:stream';
  const pipelineModuleName = 'node:stream/promises';
  const pathModule = await import(pathModuleName);
  const streamModule = await import(streamModuleName);
  const pipelineModule = await import(pipelineModuleName);
  console.log('basename', pathModule.basename('/tmp/socket.log'));
  if (!reach) {
    return 'skipped';
  }
  const nodeReadable = typeof streamModule.Readable?.fromWeb === 'function'
    ? streamModule.Readable.fromWeb(new Blob(['frame']).stream() as any)
    : streamModule.Readable.from(['frame']);
  await pipelineModule.pipeline(nodeReadable, process.stdout);
  return 'piped';
}

pipe(process.argv[2] === 'reach').then(
  (result) => console.log(result),
  (error: unknown) => console.log('rejected', (error as { code?: string }).code, error instanceof Error ? error.message : typeof error),
);
