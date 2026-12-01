/// <reference path="./rust-bun-spawn/node_modules/bun-types/index.d.ts" />
/// <reference types="node" />

async function runtimeEnvironment(): Promise<Record<string, string>> {
  return { JS_RUST_CHILD_ENV: "native" };
}

async function main(): Promise<void> {
  if (process.env.JS_RUST_RUN_BUN_ENV === "1") {
    const child = Bun.spawn(["missing-js-rust-test-command"], {
      stdin: "ignore",
      stdout: "ignore",
      stderr: "ignore",
      env: await runtimeEnvironment(),
    });
    console.log(await child.exited);
  }
  console.log("ok");
}

main();
