// raffel's inspect loader runs `const { tsImport } = await import('tsx/esm/api')`
// to evaluate TypeScript entrypoints. Lazily evaluating such a module is not
// ported natively: the import rejects with JSR1031 when it runs
// (`node main.ts inspect`). The rest of the program is unaffected.
async function importEntrypoint(entry: string): Promise<string> {
  const { tsImport } = await import('heavy-loader');
  return tsImport(entry);
}
console.log('start');
if (process.argv[2] === 'inspect') {
  importEntrypoint('app.ts').then(
    (value) => console.log(value),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (error: any) => console.log('inspect', error.code, error.message),
  );
}
