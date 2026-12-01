// process.env writes: setenv semantics — later reads observe the write,
// children inherit it, and the computed-key form works. Node's value is
// always a string.
import { spawnSync } from "node:child_process";

console.log("before:", process.env.JS_RUST_WRITE_TEST ?? "(unset)");
process.env.JS_RUST_WRITE_TEST = "written";
console.log("after:", process.env.JS_RUST_WRITE_TEST ?? "(unset)");

// Overwrite.
process.env.JS_RUST_WRITE_TEST = "rewritten";
console.log("overwrite:", process.env.JS_RUST_WRITE_TEST ?? "(unset)");

// Computed keys.
const key = "JS_RUST_" + "DYNAMIC_KEY";
process.env[key] = "via-brackets";
console.log("computed:", process.env["JS_RUST_DYNAMIC_KEY"] ?? "(unset)");

// A written variable reaches spawned children through the inherited env.
const out = spawnSync("sh", ["-c", "printf %s \"$JS_RUST_WRITE_TEST\""], { encoding: "utf8" }).stdout;
console.log("child sees:", out);

// Non-literal values.
const n = 2;
process.env.JS_RUST_WRITE_TEST = `n=${n * 3}`;
console.log("template:", process.env.JS_RUST_WRITE_TEST ?? "(unset)");
