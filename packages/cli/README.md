# js-rust

Compile ordinary TypeScript and JavaScript to small, fast native executables or WASI WebAssembly modules — no Node, no V8, no JavaScript engine in the artifact.

```console
$ cat fib.ts
function fib(n: number): number {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
console.log(fib(30));

$ js-rust run fib.ts
832040

$ js-rust build fib.ts -o fib && ./fib
832040
```

## Install

```console
$ npm install -g @reddb-io/js-rust
```

Requires Node.js 24 or newer. The default Rust backend requires Cargo and rustc. Explicit LLVM executable builds use the platform helper and runtime pack where available, plus a linker driver and SDK/sysroot; explicit C and sanitizer builds require a C compiler. Source outputs (`--emit=ir|c|rust|llvm`) require only Node. Native assembly/object output uses the matching LLVM helper.

Rust is the primary and default backend, currently targeting native builds. It emits
`#![forbid(unsafe_code)]` Rust and invokes `rustc` directly, without translating
or falling back through C:

```console
$ js-rust build fib.ts --backend rust -o fib-rust
$ ./fib-rust
832040
```

The current subset includes classes with constructors, fields, accessors,
monomorphic and virtual methods, generic specializations, abstract dispatch,
first-class constructor values, lexical `this` captures, object identity,
single inheritance, runtime `instanceof`, composition, collectable cycles,
array identity searches and higher-order callbacks, and insertion-ordered
`Map` and `Set` containers with live iteration. Compact type-directed
`JSON.stringify` covers scalars, nested
arrays, records, unions, optional fields, and circular-value errors. Typed
`JSON.parse(...) as T` boundaries validate and build the same JSON-safe types.
Common string searches, slicing, trimming, repetition, case conversion, and
UTF-16 indexed access, splitting, and integer parsing are also available. Basic `process` reads (`argv`,
`env`, platform, cwd, pid, identity, executable, architecture, and compatibility
versions) and POSIX `path` operations are available as well. Other unsupported Rust-lane
constructs fail with `JSR3001`. Synchronous UTF-8 filesystem reads, writes,
appends, existence checks, directory creation/listing/removal, file removal,
canonical paths, temporary directories, recursive removal, permissions,
copying, and renaming throw catchable JavaScript errors with errno codes on failure.
Typed arrays (`Uint8Array`, `Uint32Array`, `Int32Array`, and `Float32Array`)
support construction, element coercion, copies, shared subarray views, slicing,
bulk set, Buffer encodings/concatenation, numeric reads/writes, and byte-exact
synchronous filesystem round-trips.

Rust reuses its compiled runtime through Cargo caching. Its whole-program startup cache is still pending. Explicit C/LLVM builds use a bounded persistent cache. Exact unchanged library builds validate their recorded TypeScript/module-resolution inputs and restore the generated C/LLVM unit before starting the frontend. TypeScript comment-only edits can restore validated lowered IR instead, rebasing source locations and regenerating exact-source build identity before emission; directives, JSDoc-bearing JavaScript, token edits, configuration, package resolution, and newly appearing candidates still invalidate it. Library identity getters live in a tiny C translation unit, so build-id-only changes reuse the large compiled program object and compile only that small member before rearchiving. The native cache then applies its independent toolchain checks. Unchanged executables and library archives skip native code generation and linking after fresh compiler metadata probes, while edited builds reuse stable runtime objects. Experimental provenance-source builds bypass the early frontend tier because their fetched-source registry is process state. FFI builds with archive/object inputs or ambient `system_libraries` relink every time but still reuse runtime objects. Mutable compiler input paths such as `CPATH` and `SDKROOT`, and compiler wrappers, bypass persistent native artifacts and objects so same-path dependency edits cannot go stale. Opaque archiver wrappers rebuild library program members and archives while retaining runtime-object reuse. Direct Clang, Apple's system Clang shim, `zig cc`, trusted platform archivers, and `zig ar` retain their applicable persistent tiers. Set `JS_RUST_NO_CACHE=1` to bypass every cache or `JS_RUST_CACHE_DIR` to choose its location; an existing POSIX override must already be private, otherwise caching is bypassed without changing its permissions.

## Commands

- `js-rust build <file.ts>` — compile to a native executable or selected target artifact
- `js-rust run <file.ts>` — compile and run
- `js-rust coverage <file.ts>` — what compiles statically, and why the rest doesn't

`js-rust build app.ts --emit=ir|c|llvm|asm|obj` selects serialized typed IR,
readable C, textual LLVM IR, target assembly, or a relocatable program object
as the one primary artifact. `--emit=exe` is the default. Assembly/object
emission uses the matching helper on supported macOS, Linux, and Windows hosts
(and produces WASI artifacts when that target is selected).
Objects retain undefined `scr_*` runtime references plus the
`scr_runtime_abi_v1` compatibility marker; they are not library archives.
External consumption is experimental and requires the exact matching runtime.
`js-rust build app.ts --print=native-link-info -o app.o` prints the versioned
JSON target/runtime/link recipe without performing a link.
`--emit=asm|obj --sanitize` is rejected until ASan pipeline parity is
available.

For embedder-hosted modules that are not installed npm packages, coverage can
map an exact bare specifier to a local declaration with repeatable
`--external-types <specifier=file.d.ts>` options. This is analysis-only: the
types unblock application measurement, while runtime module uses remain
reported as blockers.

No annotations, no dialect, no special stdlib: the same TypeScript you run on Node, type-checked by the real TypeScript compiler. Programs outside the static tier can opt into `--dynamic`, which explicitly embeds a JavaScript engine (V8 by default in Rust; quickjs-ng in C/LLVM) for the parts that can't be static; everything else fails the build with a specific error code and usually a rewrite hint.

WebAssembly uses the explicit LLVM compatibility target. The latest local WASI smoke is blocked in the C runtime; see the repository native-gate report. It emits a WASI Preview 1 `.wasm` module, and `js-rust run` supplies a WASI host. The complete executable language tier—including async, generators, timers, and `--dynamic`—is supported. APIs needing capabilities WASI P1 does not expose (network sockets/fetch, child processes, OS signals, and filesystem watching), sanitizer builds, native FFI, and library-mode archive builds are rejected with `JSR3002`.

Native code can be called through an explicit, link-time C ABI manifest: declare the function signature in TypeScript, bind it to a C symbol, and build with `--ffi <manifest.json>`. See the [Native FFI guide](https://scriptc.dev/ffi).

Docs: [scriptc.dev](https://scriptc.dev)
