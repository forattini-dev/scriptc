import { expect, test } from "vitest";
import { shouldWarnLegacyCExecutable } from "./legacy-c-warning.js";

const executable = {
  executable: true,
  fromC: false,
  backend: "llvm" as const,
  sanitize: false,
};

test("warns only for generated legacy C executables on runtime-pack hosts", () => {
  expect(shouldWarnLegacyCExecutable({ ...executable, backend: undefined }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable({ ...executable, backend: "rust" }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable(executable, { JS_RUST_CC: "clang" }, true)).toBe(true);
  expect(shouldWarnLegacyCExecutable({ ...executable, fromC: true }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable({ ...executable, backend: "c" }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable({ ...executable, sanitize: true }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable({ ...executable, executable: false }, { JS_RUST_CC: "clang" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable(executable, { JS_RUST_CC: "clang", JS_RUST_TARGET: "wasm32-wasi" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable(executable, { JS_RUST_CC: "" }, true)).toBe(false);
  expect(shouldWarnLegacyCExecutable(executable, { JS_RUST_CC: "clang" }, false)).toBe(false);
});
