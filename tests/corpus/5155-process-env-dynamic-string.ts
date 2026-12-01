/// <reference types="node" />

const lease = `lease-${2 + 3}`;
process.env.JS_RUST_DYNAMIC_ENV_WRITE = lease;
console.log(process.env.JS_RUST_DYNAMIC_ENV_WRITE);
