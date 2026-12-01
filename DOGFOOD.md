# Dogfooding: compiling real projects natively

js-rust's native driver (`packages/compiler-rust`, run with `--no-engine`) compiles TypeScript and JavaScript to a native binary with no JavaScript engine and no fallback. The best evidence that it works is compiling large, real programs that were never written with js-rust in mind. This document lists the projects we use as that yardstick, where each one stands, and how you can help move them forward.

## The goal

Build a native binary for each project below, and have it behave like the same program under Node 24: identical stdout, stderr and exit codes for the behaviors we exercise. If js-rust can compile these, it can compile most real-world TypeScript.

The rules for getting there:

- **Port behavior for real.** Each unsupported API or language shape is implemented natively, not worked around by name or path of the consuming project.
- **Refuse explicitly, never diverge silently.** A shape that is not ported yet fails with a compile-time `JSRN1001` diagnostic, or with an `JSR1031` error thrown when that code runs. A native binary must never quietly do something different from Node.
- **Every fix is pinned by a test.** A small differential fixture under `tests/corpus/rust-native-<family>/` runs under Node and as a native binary with byte-identical output, and is registered in `packages/compiler-rust/tests/native.rs`. Each `JSR1031` refusal gets a native-only test. When a case only reproduces inside one project's real type graph, a unit test in the affected module covers the rule.

## Target projects

All of them are public repositories.

| Project | Repository | Entry point | Status | Next step |
| --- | --- | --- | --- | --- |
| raffel | [forattini-dev/raffel](https://github.com/forattini-dev/raffel) | `src/mcp/cli.ts` | `src/utils`, `src/utils/logger.ts` and `src/core` build native binaries that run like `tsx`; most subsystems lower to IR. The CLI now gets through type checking and planning; every blocker found so far is fixed. | Finish a full IR probe of the CLI (about 35 minutes, needs about 12 GB of free RAM), fix the next blocker, then build the binary. |
| red-skills | [reddb-io/red-skills](https://github.com/reddb-io/red-skills) | release CLI (`apps/release/src/cli.ts` in the redskilled repository) | The release CLI builds a native binary whose `--help`, `--version` and `status` output matches Node. | Cover `run` and `watch` (they need GitHub) and turn the smoke check into a test. |
| red-dev | [reddb-io/red-dev](https://github.com/reddb-io/red-dev) | `src/main.ts` | Lowers to IR (about 10 minutes, roughly 280 MB of IR). | Build the native binary (needs about 5 GB of disk). |
| redskilled | [reddb-io/redskilled](https://github.com/reddb-io/redskilled) | `apps/redskilled/src/cli.ts` | Got past a long series of blockers; the latest probe was interrupted for lack of memory before reaching the next one. | Re-run the probe and fix the next blocker. |
| redcode | [reddb-io/redcode](https://github.com/reddb-io/redcode) | `packages/util/src/effect-flock.ts`, then the CLI | Got past Effect's class mixins, the project's own standard library and several runtime builtins; the latest probe was interrupted for lack of memory. | Re-run the probe, then move on to the CLI. |
| recker | [forattini-dev/recker](https://github.com/forattini-dev/recker) | `src/cli/index.ts` | Got through most of its protocol stack (FTP, SOAP, OData, SFTP, DNS mocks, HTTP and more). | Re-run the probe and fix the next refusal. |

The detailed log of every fix, with the fixture that covers it, is in [`.red/code/plans/2026-11-21-dogfood-targets-handoff.md`](.red/code/plans/2026-11-21-dogfood-targets-handoff.md) (in Portuguese).

## How to help

1. **Build the native driver** with `pnpm build:compiler-rust`, which selects the pinned Rust toolchain. On a machine with little memory, build it directly with one job instead:

   ```bash
   cargo build -j 1 --manifest-path packages/compiler-rust/Cargo.toml --bin js-rust
   ```

2. **Clone a target project, install its dependencies, and probe it.** Lowering to IR is enough to find the next blocker, and much cheaper than a full native build:

   ```bash
   cd <project>
   <js-rust>/packages/compiler-rust/target/debug/js-rust build <entry> \
     --project tsconfig.json --allow-semantic-errors --no-engine \
     --emit ir --out <scratch>/probe.ir.json
   ```

   `--allow-semantic-errors` is there because the type checker js-rust embeds still reports a few false errors on code that `tsc` accepts. The first `JSRN1001` line tells you what is not ported yet.

3. **Reduce the blocker.** Large probes are slow. A small file inside the project that imports only the real modules or types involved usually reproduces the same failure in seconds.

4. **Write the fixture, then the fix.** Add `tests/corpus/rust-native-<family>/main.ts` (or `.cjs`/`.mjs`) that reproduces the behavior, check it against Node with `packages/compiler-rust/tools/native-parity.sh <fixture>`, implement the behavior in `packages/compiler-rust` and `packages/runtime-rust`, and register the fixture in `packages/compiler-rust/tests/native.rs`.

5. **Re-run the probe** to find the next blocker, and update the table above when a project reaches a new milestone.

### Diagnostics

| Variable | What it shows |
| --- | --- |
| `JS_RUST_TRACE_PHASES=1` | Time spent in each compiler phase and in each round of value-layout planning. |
| `JS_RUST_TRACE_VIEWS=1` | Record view pairs the compiler could not prove compatible. |
| `JS_RUST_TRACE_UNIONS=1` | Union arms and recursive layouts with no native representation. |
| `JS_RUST_TRACE_TYPES=1` | In a built binary, which runtime type check failed and where. |
| `JS_RUST_TRACE_THROW=1` | In a built binary, a backtrace for each native `TypeError`. |

### Resource needs

The large probes are heavy. The raffel CLI probe needs about 12 GB of free RAM for its roughly 35 minutes; red-dev's native build needs several GB of disk. On a smaller machine, run one heavy task at a time and keep Cargo at `-j 1`. A machine with more memory is the fastest way to move raffel forward right now.

## Open questions for the maintainer

- CommonJS dependencies larger than 4 MB that no executed code needs (raffel reaches the whole TypeScript compiler through a lazy import) are not compiled; importing or requiring them throws `JSR1031`. The limit can be changed with `JS_RUST_LAZY_COMMONJS_SOURCE_LIMIT`.
- `fs.watch`, `fs.watchFile` and `fs.unwatchFile` throw `JSR1031` when called instead of being ported.
