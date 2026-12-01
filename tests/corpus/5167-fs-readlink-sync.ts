/// <reference types="node" />
import { readlinkSync } from "node:fs";

const path = process.env.JS_RUST_READLINK_PATH;
console.log(path === undefined ? "ok" : readlinkSync(path).endsWith("target"));
