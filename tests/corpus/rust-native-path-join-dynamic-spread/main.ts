// redskilled's npm fetch: `join(stagingDir, "node_modules", ...NPM_PACKAGE.split("/"))`
// spreads a computed list of path segments; literal tuples keep working.
import { join, posix, resolve } from "node:path";
const NPM_PACKAGE = "@reddb-io/redskilled";
const stagingDir = "/tmp/stage";
console.log(posix.join(stagingDir, "node_modules", ...NPM_PACKAGE.split("/")));
const segments: string[] = ["a", "b"];
segments.push("c");
console.log(join("root", ...segments).replaceAll("\\", "/"), join(...segments, "..", "d").replaceAll("\\", "/"));
const FIXED = ["x", "y"] as const;
console.log(join("base", ...FIXED).replaceAll("\\", "/"), resolve("/") === resolve(...["/"]));
