// Recker's compression plugin feature-tests `typeof CompressionStream` before
// using the WHATWG compression streams. They are functions natively, and
// constructing one throws JSR1031 (`node main.ts construct`).
console.log(typeof CompressionStream, typeof DecompressionStream, typeof CompressionStream !== 'undefined');
if (process.argv[2] === 'construct') {
  try {
    const stream = new CompressionStream('gzip');
    console.log(typeof stream.readable);
  } catch (error) {
    console.log('construct', (error as { code?: string }).code, (error as Error).message);
  }
}
