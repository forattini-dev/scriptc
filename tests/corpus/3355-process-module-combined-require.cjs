const { versions, env } = require("node:process");
console.log(versions.node);
env.JS_RUST_PROCESS_ALIAS_PROBE = "combined";
console.log(process.env.JS_RUST_PROCESS_ALIAS_PROBE);
delete env.JS_RUST_PROCESS_ALIAS_PROBE;
console.log(process.env.JS_RUST_PROCESS_ALIAS_PROBE ?? "deleted");
