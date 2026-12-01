// red-dev's recordShellEnv: `await writeShellEnvAt(home, vars)` passes the
// `string | undefined` binding narrowed by `if (!home) return`, and a later
// call in the same body passes an erased home from the other side of WSL.
async function writeShellEnvAt(home: string, vars: Record<string, string>): Promise<void> {
  console.log("write", home, Object.keys(vars).join(","));
}
async function otherHome(): Promise<string | null> {
  const probe = JSON.parse('{"other":"/mnt/c/Users/red"}');
  return probe.other;
}
async function recordShellEnv(vars: Record<string, string>, env: Record<string, string | undefined>): Promise<void> {
  const home = env["HOME"] ?? env["USERPROFILE"];
  if (!home) return;
  await writeShellEnvAt(home, vars);
  const other = await otherHome();
  if (other && other !== home) await writeShellEnvAt(other, vars);
}
recordShellEnv({ B: "2", C: "3" }, { HOME: "/home/red" })
  .then(() => recordShellEnv({ D: "4" }, {}))
  .then(() => console.log("done"));
