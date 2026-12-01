import { env as settings } from "node:process";

delete process.env.JS_RUST_PROCESS_ALIAS_PROBE;
console.log(settings.JS_RUST_PROCESS_ALIAS_PROBE ?? "absent");
process.env.JS_RUST_PROCESS_ALIAS_PROBE = "global";
console.log(settings.JS_RUST_PROCESS_ALIAS_PROBE);
settings.JS_RUST_PROCESS_ALIAS_PROBE = "alias";
console.log(process.env.JS_RUST_PROCESS_ALIAS_PROBE);
delete settings.JS_RUST_PROCESS_ALIAS_PROBE;
console.log(process.env.JS_RUST_PROCESS_ALIAS_PROBE ?? "deleted");

function shadow(settings: { JS_RUST_PROCESS_ALIAS_PROBE: string }): string {
  return settings.JS_RUST_PROCESS_ALIAS_PROBE;
}
console.log(shadow({ JS_RUST_PROCESS_ALIAS_PROBE: "local" }));
