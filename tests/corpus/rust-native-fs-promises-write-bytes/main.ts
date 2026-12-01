// redskilled's fetch adapter: `await writeFile(path, bytes)` after mkdir.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
const adapter = {
  async writeFile(path: string, bytes: Uint8Array): Promise<void> {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  },
};
async function main(): Promise<void> {
  const root = join(tmpdir(), `scriptc-write-bytes-${process.pid}`);
  const file = join(root, "nested", "blob.bin");
  await adapter.writeFile(file, new Uint8Array([104, 105, 0, 255]));
  const back = await readFile(file);
  console.log(back.length, back[0], back[3], back.subarray(0, 2).toString());
  await writeFile(file, new TextEncoder().encode("é"), { mode: 0o600 });
  console.log((await readFile(file)).length);
  try {
    await writeFile(file, new Uint8Array([1]), { flag: "wx" });
  } catch (error) {
    console.log("exists", (error as NodeJS.ErrnoException).code);
  }
  await rm(root, { recursive: true, force: true });
  console.log("done");
}
main();
