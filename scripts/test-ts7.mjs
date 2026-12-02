#!/usr/bin/env node

import { readdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const configOnly = process.argv[2] === "--check-config";
if (process.argv.length > 2 && (!configOnly || process.argv.length !== 3)) {
  console.error("usage: node scripts/test-ts7.mjs [--check-config]");
  process.exit(2);
}

const ALLOWED_TYPESCRIPT5_IMPORTS = new Set([
  "packages/compiler/src/frontend/bun-island-rewrite.ts",
  "packages/compiler/src/frontend/cjs-bun-exports.ts",
  "packages/compiler/src/frontend/cjs-lexer.ts",
  "packages/compiler/src/frontend/lowering/lower-comptime.ts",
  "packages/compiler/src/frontend/npm-static-declarations.ts",
  "packages/compiler/src/frontend/npm-static-readability.ts",
  "packages/compiler/src/frontend/npm-static-rewrite.ts",
  "packages/compiler/src/frontend/npm-static-types.ts",
  "packages/compiler/src/frontend/npm-typescript.ts",
  "packages/compiler/src/frontend/npm.ts",
  "packages/compiler/src/frontend/provenance.ts",
  "packages/compiler/src/frontend/ts7/world-check.ts",
  "packages/compiler/src/library/semantic-source.ts",
  "packages/compiler/test/emit-rust.test.ts",
  "packages/compiler/test/ts7/harness.ts",
  "packages/compiler/test/ts7/resolver-parity.test.ts",
]);

function sourceFilesUnder(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFilesUnder(path));
    else if (entry.isFile() && /\.[cm]?tsx?$/.test(entry.name)) files.push(path);
  }
  return files;
}

const importPattern = /(?:from\s+|import\s*\()\s*["']typescript5["']/;
const actualImports = new Set(
  [
    ...sourceFilesUnder(resolve(repoRoot, "packages/compiler/src")),
    ...sourceFilesUnder(resolve(repoRoot, "packages/compiler/test")),
  ]
    .filter((path) => importPattern.test(readFileSync(path, "utf8")))
    .map((path) => relative(repoRoot, path).replaceAll("\\", "/")),
);

const missing = [...ALLOWED_TYPESCRIPT5_IMPORTS].filter((path) => !actualImports.has(path));
const unexpected = [...actualImports].filter((path) => !ALLOWED_TYPESCRIPT5_IMPORTS.has(path));
if (missing.length > 0 || unexpected.length > 0) {
  if (missing.length > 0) console.error(`Stale TypeScript 5 island allowlist entries:\n${missing.join("\n")}`);
  if (unexpected.length > 0) console.error(`Unexpected TypeScript 5 imports:\n${unexpected.join("\n")}`);
  process.exit(1);
}

const compilerPackage = JSON.parse(
  readFileSync(resolve(repoRoot, "packages/compiler/package.json"), "utf8"),
);
if (compilerPackage.scripts?.build !== "node scripts/build-native-checker.mjs && node node_modules/typescript/bin/tsc -p tsconfig.json") {
  console.error("@reddb-io/js-rust-compiler must build with the TypeScript 7 toolchain");
  process.exit(1);
}
if (configOnly) {
  console.log("TypeScript 7 import boundaries and build configuration verified");
  process.exit(0);
}

const vitest = resolve(repoRoot, "node_modules/vitest/vitest.mjs");
const result = spawnSync(
  process.execPath,
  [vitest, "run", "packages/compiler/test/ts7"],
  {
    cwd: repoRoot,
    stdio: "inherit",
    env: { ...process.env, JS_RUST_TS7_ALL: "1" },
  },
);

if (result.error !== undefined) {
  console.error(result.error.message);
  process.exitCode = 1;
} else if (result.signal !== null) {
  console.error(`TypeScript 7 parity sweep terminated by ${result.signal}`);
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 1;
}
