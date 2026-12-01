// red-dev's config path: a guard on `!env.FILE && !home` proves `home` only
// when FILE is empty, which the checker cannot connect, so the code asserts
// `home!`. An absent value raises a catchable TypeError at the assertion.
import { join } from "node:path";
function configPath(env: Record<string, string | undefined>): string {
  const home = env.USERPROFILE ?? env.HOME;
  if (!env.FILE && !home) throw Error("HOME or USERPROFILE is required");
  return env.FILE || join(home!, ".red", "dev", "config.yaml");
}
console.log(configPath({ HOME: "/home/red" }).replaceAll("\\", "/"));
console.log(configPath({ FILE: "/etc/red.yaml" }));
try {
  configPath({});
} catch (error) {
  console.log("missing", (error as Error).message);
}
