// undici calls `body.stream()` on erased values while Recker's HlsPromise
// declares `async *stream()`. Erased dispatch collects every same-named
// method; the async generator has no erased form, so it stays out of the
// dynamic table and the program still compiles and runs.
class Playlist {
  segments: string[];
  constructor(segments: string[]) {
    this.segments = segments;
  }
  async *stream(): AsyncGenerator<string> {
    for (const segment of this.segments) {
      yield segment;
    }
  }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function openStream(body: any): string {
  return typeof body.stream === 'function' ? String(body.stream()) : 'no stream';
}
async function main(): Promise<void> {
  const playlist = new Playlist(['a.ts', 'b.ts']);
  const seen: string[] = [];
  for await (const segment of playlist.stream()) {
    seen.push(segment);
  }
  console.log(seen.join(','));
  console.log(openStream({ stream: () => 'readable' }), openStream({}));
}
main();
