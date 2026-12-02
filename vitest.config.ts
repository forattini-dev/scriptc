import { chmodSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Compiled-binary + oracle caches for the test lanes (see cc.ts's cache block
// and tests/harness/README.md). Workers inherit JS_RUST_CACHE_DIR from here;
// JS_RUST_NO_CACHE=1 in the caller's environment bypasses every cache in both
// directions (no reads, no writes). Production builds use the platform cache;
// this explicit override keeps test artifacts repo-local and disposable.
const configuredCacheDir = process.env["JS_RUST_CACHE_DIR"];
const cacheDir =
  configuredCacheDir ??
  fileURLToPath(new URL("./node_modules/.cache/js-rust-tests/cas", import.meta.url));
const testTmpDir =
  process.env["TMPDIR"] ??
  join(process.env["XDG_CACHE_HOME"] ?? join(homedir(), ".cache"), "js-rust", "test-tmp");

// The production cache refuses an existing explicit override that is visible
// to other users. This repository owns the default test-only override, so
// create (or repair) it before any oracle subdirectory can implicitly create
// the root with the process umask (normally 0755). Otherwise native caching is
// silently disabled and every corpus case recompiles the complete C runtime.
if (configuredCacheDir === undefined && process.env["JS_RUST_NO_CACHE"] !== "1") {
  mkdirSync(cacheDir, { recursive: true, mode: 0o700 });
  if (process.platform !== "win32") chmodSync(cacheDir, 0o700);
}
if (process.platform !== "win32") mkdirSync(testTmpDir, { recursive: true });

// Native differential tests are memory-heavy, so two workers is the safe host
// default. CI and larger machines can override it explicitly.
const configuredWorkers = process.env["JS_RUST_TEST_WORKERS"] ?? "2";
const workers = Number(configuredWorkers);
if (!Number.isInteger(workers) || workers < 1) {
  throw new Error("JS_RUST_TEST_WORKERS must be a positive integer");
}

export default defineConfig({
  resolve: {
    alias: {
      // Tests run against compiler source directly — no build step needed.
      "@reddb-io/js-rust-compiler": fileURLToPath(
        new URL("./packages/compiler/src/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    include: [
      "tests/harness/**/*.test.ts",
      "packages/*/src/**/*.test.ts",
      "packages/*/test/**/*.test.ts",
    ],
    // The Test262 regression profile compiles every pinned vendor case and is
    // currently red on ten known compiler bugs recorded in
    // .red/researches/2026-09-25-upstream-merge/test262-baseline.json. It runs
    // as its own gate via `pnpm test:test262` and joins CI once the lane is
    // green; keeping it out of the default suite leaves the ordinary gate at
    // its pre-existing baseline rather than adding ten new failures.
    exclude: ["**/node_modules/**", "**/dist/**", "tests/harness/test262.test.ts"],
    // Differential tests spawn clang + binaries; give them room. 300s is a
    // hang detector, not a performance bound: under a merge gate sharing
    // the box with lane compiles, a legitimately compile-heavy corpus
    // entry can starve past 120s (1751 timed out twice on 2026-07-20 while
    // passing in 3s isolated and uncached).
    testTimeout: 300_000,
    hookTimeout: 300_000,
    env: {
      JS_RUST_CACHE_DIR: cacheDir,
      ...(process.platform === "win32" ? {} : { TMPDIR: testTmpDir }),
      JS_RUST_NATIVE_WORKERS: process.env["JS_RUST_NATIVE_WORKERS"] ?? "2",
      CARGO_BUILD_JOBS: process.env["CARGO_BUILD_JOBS"] ?? "1",
      // The differential lanes run against one immutable checkout/toolchain
      // per worker. Reuse expensive compiler/linker metadata probes inside
      // that session; cc.test.ts removes this flag to keep exercising
      // production's fresh-probe invalidation guarantees.
      JS_RUST_TEST_STABLE_TOOLCHAIN:
        process.env["JS_RUST_TEST_STABLE_TOOLCHAIN"] ?? "1",
    },
    maxWorkers: workers,
    minWorkers: 1,
    globalSetup: ["./tests/harness/suite-lock.mjs"],
  },
});
