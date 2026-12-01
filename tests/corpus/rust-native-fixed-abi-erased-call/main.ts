// red-dev: an earlier call fixes a function's ABI, then a later call passes
// erased values the checker types as compatible (`localPath(current, env)`
// after `current` came from an untyped record; `releaseAgeExcludes(entries,
// AGENTS)` with an agent list wider than `{ mise?: string }`).
interface MiseEntry { tool: string; version: string }
function releaseAgeExcludes(entries: readonly MiseEntry[], hosts: readonly { mise?: string }[] = []): string[] {
  return [...entries.map((entry) => entry.tool), ...hosts.flatMap((host) => (host.mise ? [host.mise] : []))];
}
function localPath(windowsPath: string, env: string): string {
  if (env !== "wsl") return windowsPath;
  const m = /^([A-Za-z]):[\\/](.*)$/.exec(windowsPath);
  if (!m?.[1]) return windowsPath;
  return `/mnt/${m[1].toLowerCase()}/${(m[2] ?? "").replace(/\\/g, "/")}`;
}
const entries: MiseEntry[] = [{ tool: "node", version: "24" }];
console.log(releaseAgeExcludes(entries).join(","), localPath("C:\\Users\\red", "wsl"));
const record = JSON.parse('{"root":"D:\\\\share","agents":[{"name":"claude","mise":"npm:claude"},{"name":"codex"}]}');
const current: string | null = record.root;
const AGENTS: readonly { name: string; mise?: string }[] = record.agents;
if (current) console.log(localPath(current, "wsl"), localPath(current, "windows"));
console.log(releaseAgeExcludes(entries, AGENTS).join(","));
