import { hostSupportsRuntimePack } from "../scripts/runtime-pack-host.mjs";

export const LEGACY_C_EXECUTABLE_WARNING =
  "js-rust: warning: JS_RUST_CC selects the deprecated legacy C executable path on macOS arm64; " +
  "unset it to use the bundled LLVM helper/runtime pack, or use JS_RUST_LINKER to select the platform linker driver\n";

export function shouldWarnLegacyCExecutable(options: {
  executable: boolean;
  fromC: boolean;
  backend: "c" | "llvm" | "rust" | undefined;
  sanitize: boolean;
}, env: NodeJS.ProcessEnv = process.env, runtimePackHost = hostSupportsRuntimePack()): boolean {
  return options.executable && !options.fromC &&
    options.backend === "llvm" && !options.sanitize &&
    (env["JS_RUST_TARGET"] ?? "") === "" &&
    runtimePackHost &&
    env["JS_RUST_CC"] !== undefined && env["JS_RUST_CC"] !== "";
}
