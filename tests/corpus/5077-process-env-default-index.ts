const defaultEnv: Readonly<Record<string, string | undefined>> = {};

function readEnv(
  env: Readonly<Record<string, string | undefined>> = defaultEnv,
): string {
  return env["JS_RUST_MISSING_ENV"] ?? "missing";
}

console.log(readEnv({ JS_RUST_MISSING_ENV: "present" }));
console.log(readEnv({}));
