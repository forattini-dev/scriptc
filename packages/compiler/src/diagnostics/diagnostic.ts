/* Diagnostic codes live in ONE registry. Message strings are never inlined
 * at rejection sites — every "not supported yet" the compiler can produce is
 * enumerable here, which is the seed of the future coverage report
 * ("N constructs prevented static compilation, grouped by code").
 *
 * Code bands:
 *   SC0xxx  preflight gates: TypeScript errors passed through (JSR0001),
 *            project-config incompatibilities (JSR0002), malformed imported
 *            JSON modules (JSR0003), and upstream tsgo checker panics
 *            surfaced as source-anchored diagnostics (JSR0004)
 *   SC1xxx  supported-TypeScript-not-yet: valid TS outside the current subset
 *   SC2xxx  js-rust type rules (types we cannot compile yet)
 *   SC3xxx  backend/target coverage: the program is valid, but the selected
 *            alternate backend or execution target does not include it
 *            (JSR3001 — backend refusal; JSR3002 — target refusal;
 *            JSR3003 — no-engine admission; JSR3004 — helper code generation;
 *            JSR3005 — helper installation/version failure)
 *   SC4xxx  library-mode/profile refusals (the library-emission mode): profile
 *            malformed (JSR4001), export unresolved (JSR4002), unmappable
 *            signature (JSR4003), async/generator export (JSR4004), the
 *            async_free graph requirement (JSR4005), island/dynamic on the
 *            library path (JSR4006), generic export signatures (JSR4007),
 *            contract-sidecar projection (JSR4009), multi-site type
 *            declarations feeding a tabled type (JSR4010), conditional/
 *            mapped types producing a tabled type (JSR4011), the
 *            inbound-bytes host-contract runtime trap (JSR4012 — a
 *            structured trap-teaching code, not a refusal), the
 *            runtime detected-trap family JSR4013–JSR4019 (RUNTIME codes
 *            like JSR4012, classified by the library trap funnel —
 *            LIB_RUNTIME_TRAP_CODES below), and npm packages a library
 *            graph imports that fail the npm-static eligibility bar
 *            (JSR4020 — static-or-refuse; eligible packages compile
 *            statically instead), the ask-5 determinism fence
 *            denial (JSR4008 — a profile-fenced manifest surface reached
 *            by the compiled library module graph), and the ask-4
 *            integer-boundary refusals — one code per failed obligation,
 *            the catch-all-split convention (distinct user stories get
 *            distinct codes): representability (JSR4021 — the literal's
 *            source spelling does not round-trip f64), wholeness
 *            (JSR4022 — may-be-NaN or may-be-fractional at a declared
 *            i64/u64 slot), and range (JSR4023 — the proven interval does
 *            not fit ±(2^53 − 1), or is negative at a u64 slot), the
 *            host-callback surface (JSR4024 — a signature-only ambient
 *            function reference the profile's callbacks section cannot
 *            serve), the unregistered-callback runtime trap (JSR4025 — a
 *            structured trap-teaching code in the funnel-classified family,
 *            not a refusal), and callback-time library re-entry (JSR4026 —
 *            the distinct detected trap for an attempted ABI entry while a
 *            host callback handler is active)
 *   SC5xxx  native FFI: malformed manifests (JSR5001), a configured
 *            binding that is not an ambient function declaration
 *            (JSR5002), and a TypeScript signature that does not match its
 *            declared native ABI classes (JSR5003), and native toolchain
 *            failures while applying a valid profile (JSR5004)
 *   SC9xxx  internal compiler errors (still source-anchored)
 */
import type { SrcLoc } from "../ir/ir.js";

/* Internal prioritization buckets. NEVER rendered to users — user-facing
 * output says only what is and isn't supported (plus hints); scheduling is
 * maintainer business. Used to order blockers in the coverage report. */
export type Milestone = "M1" | "M2" | "M3" | "M4" | "M5" | "later";

export interface ScrDiagnostic {
  code: `JSR${number}`;
  message: string;
  loc: SrcLoc;
  milestone?: Milestone;
  hint?: string;
  /** Embedder-authored guidance riding a refusal (the ask-5 teaching
   * surface): rendered as its own visibly-attributed trailing line, so the
   * tool's message and hint stay the tool's and the profile's text is
   * recognizably the profile's. Only library-mode refusals carry one —
   * the text always arrives prefixed `from the '<profile name>' profile:`. */
  note?: string;
}

/** JSR3002/JSR3004/JSR3005 — native-helper target, installation, and execution
 * failures. These are ordinary build diagnostics: a missing optional package
 * or malformed LLVM input must never surface as an internal compiler error. */
export function nativeCodegenDiag(
  code: "JSR3002" | "JSR3005" | "JSR3004",
  message: string,
  file: string,
): ScrDiagnostic {
  return {
    code,
    message,
    loc: { file, start: 0, end: 0 },
    ...(code === "JSR3005"
      ? { hint: "reinstall js-rust with optional dependencies enabled for this host" }
      : {}),
  };
}

/* ── SC5xxx: native FFI ───────────────────────────────────────────────── */

/** JSR5001 — the outbound native-FFI manifest is malformed or unreadable. */
export function ffiProfileDiag(detail: string, profilePath: string): ScrDiagnostic {
  return {
    code: "JSR5001",
    message: `FFI manifest invalid: ${detail}`,
    loc: { file: profilePath, start: 0, end: 0 },
  };
}

/** JSR5002 — a manifest binding must resolve to a signature-only ambient
 * function. A function with a body is ordinary js-rust code and must never
 * silently turn into a native call because its name happened to match. */
export function ffiBindingDiag(name: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR5002",
    message: `FFI binding '${name}' cannot be resolved: ${detail}`,
    loc,
    hint:
      `declare it as a signature-only ambient function, for example ` +
      `'declare function ${name}(...): ...'; js-rust only replaces direct calls of that exact binding`,
  };
}

/** JSR5003 — the ambient TypeScript signature and manifest ABI disagree. */
export function ffiSignatureDiag(name: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR5003",
    message: `FFI binding '${name}' has an incompatible signature: ${detail}`,
    loc,
    hint:
      "FFI parameter classes: f64/u8/u32/i32 (TypeScript number), bool, string, and bytes " +
      "(Uint8Array/Buffer); format 2 also accepts call-scoped callback descriptors with explicit context slots; " +
      "format 3 callback parameters additionally accept cstring/string (TypeScript string) and bytes (Uint8Array); " +
      "format 4 adds retained callback descriptors and explicit release references; " +
      "return classes: f64/u8/u32/i32, bool, and void",
  };
}

/** JSR5004 — the compiler driver could not build/link a valid outbound FFI
 * profile. This is source-facing because missing symbols, incompatible
 * archives, and unavailable system libraries are profile inputs rather than
 * compiler crashes. */
export function ffiNativeBuildDiag(detail: string, profilePath: string): ScrDiagnostic {
  return {
    code: "JSR5004",
    message: `FFI native build failed: ${detail}`,
    loc: { file: profilePath, start: 0, end: 0 },
    hint:
      "check that every native symbol and system library exists, archive/object ordering is correct, " +
      "and each input matches the selected target",
  };
}

interface UnsupportedEntry {
  feature: string;
  milestone: Milestone;
  hint?: string;
}

export const UNSUPPORTED: Record<string, UnsupportedEntry> = {
  JSR1010: {
    feature: "package imports",
    milestone: "M4",
    hint:
      "relative imports (./file, ../dir/file), package.json-mediated project " +
      "imports (#alias via the imports field, self-name references via " +
      "exports), installed npm packages (their code runs under --dynamic), " +
      "and the built-in fs, fs/promises, path, os, url, crypto, zlib, " +
      "child_process, net, http, tls, https, http2, dgram, dns, util, " +
      "util/types, string_decoder, querystring, readline, events, stream, " +
      "stream/promises, stream/consumers, buffer, assert, assert/strict, worker_threads, " +
      "cluster, tty, async_hooks, timers, timers/promises, " +
      "diagnostics_channel, perf_hooks, and module modules (bare or " +
      "node:-prefixed) and node:test (node:-prefixed only, like in Node) " +
      "are supported",
  },
  // JSR1011 (exports) shipped via export modifiers — retired, do not reuse.
  // Default exports/imports SHIPPED (expression, function/class declaration
  // — named and anonymous — `export { x as default }`, default re-exports,
  // and the CJS default interop). JSR1012's remaining uses are the residual
  // edges, each named at its site: default imports of builtin modules
  // without a default surface, default-exporting a MUTABLE binding (Node
  // snapshots; not modeled), named imports from JSON modules, and the
  // require()-of-JSON forms.
  JSR1012: {
    feature: "default exports/imports",
    milestone: "later",
    hint: "use named exports: export function f() {} / import { f } from \"./m\"",
  },
  // Namespace imports of USER modules shipped (`import * as ns from
  // "./m"` and `export * as ns from "./m"`: ns.member resolves statically
  // to the exporter's own registrations). JSR1013's remaining uses name
  // their edges: the ns OBJECT as a first-class value, namespace imports
  // of JSON/CommonJS modules, runtime import = require(...) forms, and
  // require() in an ES module.
  JSR1013: { feature: "namespace imports (* as ns)", milestone: "later" },
  JSR1014: {
    feature: "re-exports and export lists",
    milestone: "later",
    hint: "export declarations directly: export function f() {}",
  },
  JSR1015: { feature: "dynamic import()", milestone: "M4" },
  // Benign cycles are ADMITTED (Node runs them as cache hits): cycles of
  // ES modules whose top levels are declaration-only and whose
  // cycle-crossing bindings are used only inside function bodies (mutual
  // recursion, cross-module class references), plus closing edges that
  // bind nothing readable. JSR1016 remains for exactly the cycles where
  // Node's partial initialization is observable — the message names the
  // offending binding or top-level statement.
  JSR1016: {
    feature: "circular imports",
    milestone: "later",
    hint: "cycles of ES modules with declaration-only top levels whose cycle-crossing bindings are only used inside function bodies compile as-is; move the named top-level read or call into a function body (or break the named edge) so nothing runs during the cycle's init window",
  },
  // Class DECLARATIONS shipped; JSR1020's remaining use is class expressions.
  JSR1020: { feature: "class expressions", milestone: "later" },
  // JSR1021 (arrow functions/closures) and JSR1022 (nested function
  // declarations) shipped — codes retired, do not reuse.
  // JSR1023 (object literals) shipped as records — code retired, do not
  // reuse. (Spread, computed keys, getters/setters and `this` in
  // object-literal methods remain rejected via JSR1090.)
  // JSR1024 (arrays) shipped — code retired, do not reuse.
  // `var` declarations shipped (function-scope hoisting, redeclaration
  // merge, the shared-binding loop capture semantics). JSR1030's remaining
  // uses are the var edges with no honest lowering — each names its shape
  // and remedy inline (a reference above the declaration whose early reads
  // would be an unrepresentable `undefined`; `var` loop bindings in
  // `for await`).
  JSR1030: {
    feature: "var declarations",
    milestone: "later",
  },
  JSR1031: { feature: "destructuring", milestone: "M2" },
  // JSR1032 (multiple declarations in one statement) shipped — code retired,
  // do not reuse. (Multi-declaration for-loop initializers remain rejected
  // via JSR1090.)
  // JSR1033 (let without an initializer) shipped — code retired, do not
  // reuse.
  JSR1040: {
    feature: "loose equality (== and !=)",
    milestone: "M4",
    hint: "primitive and primitive-union coercions plus the x == null / x != null idiom compile statically; object-to-primitive comparisons can execute valueOf/toString — convert the object explicitly first",
  },
  // JSR1041 (bitwise operators, ToInt32 semantics) shipped — code retired,
  // do not reuse.
  JSR1042: {
    feature: "logical operators on mixed operand types",
    milestone: "later",
    hint: "give both operands the same type (number, string, or boolean)",
  },
  JSR1043: { feature: "comparing non-number, non-string values", milestone: "M1" },
  JSR1045: {
    feature: "increment/decrement in expression position",
    milestone: "later",
    hint: "use ++/-- as a standalone statement, or write x = x + 1",
  },
  JSR1050: { feature: "labeled break/continue", milestone: "later" },
  // JSR1051 (do-while loops) shipped — code retired, do not reuse.
  JSR1052: { feature: "for-in loops", milestone: "M4" }, // for-of over arrays shipped in M1
  // JSR1060 (switch statements) shipped — code retired, do not reuse.
  // JSR1061 (exceptions: throw/try/catch/finally) shipped — code retired, do
  // not reuse. (Identifier catch bindings shipped too; what remains rejected
  // is destructuring patterns — JSR1062 — un-narrowed binding uses —
  // JSR1063 — and jumps crossing a finally — JSR1090.)
  JSR1062: {
    feature: "destructuring catch clause bindings",
    milestone: "later",
    hint: "bind an identifier (catch (e)) and narrow it — 'e instanceof Error' exposes .name/.message, typeof tests expose primitives",
  },
  JSR1063: {
    feature: "this use of a catch binding",
    milestone: "later",
    hint: "a catch binding is typed by what was thrown — narrow before reading: 'if (e instanceof Error)' (then .name/.message), 'typeof e === \"string\"/\"number\"/\"boolean\"', or rethrow with 'throw e'; String(e) and `${e}` also compile ('Error: msg' for Error payloads — Node's String(), which has no stack), so 'e instanceof Error ? e.message : String(e)' works as-is",
  },
  JSR1070: { feature: "async/await", milestone: "M3" },
  JSR1071: { feature: "generators", milestone: "later" },
  // `this` in class methods (+ lexical capture by arrows) shipped; what
  // remains is `this` outside any method (top level, plain functions).
  JSR1080: { feature: "'this' outside a class method", milestone: "later" },
  JSR1090: { feature: "this syntax", milestone: "later" }, // generic fallback; message names the construct
  JSR1100: {
    feature: "operations on 'unknown' values",
    milestone: "later",
    hint: "validate with 'as <type>' first — the cast checks the dynamic value at runtime and throws on mismatch",
  },
  JSR1101: {
    feature: "converting typed values to 'unknown'",
    milestone: "later",
    hint: "numbers, strings, booleans, JSON-safe records/arrays/unions (a deep copy), functions, program class instances, and supported native handles convert into 'unknown' slots; functions, exact-class round trips, and handles preserve identity, while this value's type has no dynamic representation yet",
  },
  // Regex fences. JSR1120 is the shared code for regex features outside the
  // supported slice (the rejection site names the construct); JSR1121 is
  // the statefulness fence, with its own hint.
  JSR1120: {
    feature: "this regex feature",
    milestone: "later",
    hint: "supported: literal regexes with the g/i/m/s/u/y flags — .test(), .exec()/.match()/.matchAll(), named capture groups (.groups, $<name> templates, \\k<name>), .source/.flags, and string replace/replaceAll/split with string replacement templates",
  },
  JSR1121: {
    feature: "'.test()' on a regex with the 'g' or 'y' flag",
    milestone: "later",
    hint: "this lowering configuration does not model mutable lastIndex state; use --backend rust for stateful test/exec, or use a non-stateful pattern",
  },
};

/** The construct-fence codes MINTED BY FACTORY FUNCTIONS below (never keys
 * of UNSUPPORTED): the other half of the enumerable code registry, indexed
 * so the surface manifest (coverage/surface-manifest.ts) can catalog every
 * refusal code a program's constructs can meet. `status` says what the
 * refusal means for the construct: "dynamic-only" codes mark constructs
 * that RUN under --dynamic (the report's dynamic-capable family —
 * JSR2010/JSR2011/JSR2012/JSR2013); "unsupported" codes mark constructs with
 * no lowering on either tier. Process-level codes are deliberately absent:
 * preflight gates (JSR0001–JSR0004), comptime evaluation failures (JSR1110),
 * backend/target refusals (JSR3001/JSR3002), and internal errors
 * (JSR9001/JSR9002) report problems or engine tiers, not language/stdlib
 * surface. */
export const FENCE_CODES: Record<string, { name: string; status: "unsupported" | "dynamic-only" }> = {
  // JSR2001 is the residual type fence: the named type-shape families each
  // carry their own code (JSR2005 generic signatures, JSR2006 index
  // signatures, JSR2007 overloads, JSR2008 intersections, JSR2009 component
  // fences; standard-library types with no lowering report JSR2020). What
  // remains here is the remainder the name enumerates.
  JSR2001: { name: "values of types outside the compilable set (constructor objects and library-derived or unresolved generic shapes)", status: "unsupported" },
  JSR2002: { name: "record shape flows outside the width-copy rules (shapes must match exactly or width-coerce)", status: "unsupported" },
  JSR2003: { name: "union-to-union conversions outside the re-tagging rule", status: "unsupported" },
  JSR2004: { name: "uses of a binding whose declaration did not compile (cascade marker)", status: "unsupported" },
  JSR2005: { name: "values whose type keeps a generic call signature (a compiled function is one concrete signature)", status: "unsupported" },
  JSR2006: { name: "index-signature object types outside the supported shape", status: "unsupported" },
  JSR2007: { name: "values of overloaded function type (a compiled function value is one signature)", status: "unsupported" },
  JSR2008: { name: "intersection types with no resolved lowering", status: "unsupported" },
  JSR2009: { name: "supported container and function shapes over a component type outside its slot", status: "unsupported" },
  JSR2010: { name: "constructs that exist only in the embedded dynamic engine", status: "dynamic-only" },
  JSR2011: { name: "'any'-typed values and the operations on them", status: "dynamic-only" },
  JSR2012: { name: "standard-library surface that runs in the embedded dynamic engine", status: "dynamic-only" },
  JSR2013: { name: "npm package imports and values (the package's implementation runs in the embedded engine)", status: "dynamic-only" },
  JSR2020: { name: "standard-library or @types/node surface with no lowering", status: "unsupported" },
  JSR2030: { name: "npm package code that cannot be embedded for the dynamic engine", status: "unsupported" },
};

export function unsupportedDiag(
  code: keyof typeof UNSUPPORTED & `JSR${number}`,
  loc: SrcLoc,
  featureOverride?: string,
  hintOverride?: string,
): ScrDiagnostic {
  const entry = UNSUPPORTED[code]!;
  const feature = featureOverride ?? entry.feature;
  const diag: ScrDiagnostic = {
    code,
    message: `${feature} ${plural(feature) ? "are" : "is"} not supported yet`,
    loc,
    milestone: entry.milestone,
  };
  const hint = hintOverride ?? entry.hint;
  if (hint !== undefined) diag.hint = hint;
  return diag;
}

function plural(feature: string): boolean {
  const head = feature.split(" (")[0]!.trim();
  return /s$/.test(head) && !/(?:ness|this|ss)$/.test(head);
}

export function tscPassthroughDiag(message: string, loc: SrcLoc): ScrDiagnostic {
  return { code: "JSR0001", message, loc };
}

/** Node's package scope forces CommonJS, but the source contains a marker
 * that is legal only when the file is parsed as ESM (static import/export,
 * import.meta, top-level await, or a lexical CommonJS-wrapper redeclaration).
 * TypeScript's bundler-mode checker does not model this Node loader rule. */
export function commonJsModuleSyntaxDiag(loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR1013",
    message: "Node classifies this file as CommonJS, where this ES-module syntax marker is a SyntaxError",
    loc,
    milestone: "later",
    hint: "use a .mjs/.mts extension or set the nearest package.json's \"type\" to \"module\"",
  };
}

/** Node stops package-scope lookup at the nearest package.json even when it
 * is malformed, then refuses the module with ERR_INVALID_PACKAGE_CONFIG.
 * The compiler must fail before lowering instead of inheriting a parent
 * package's type and producing a runnable binary. */
export function invalidPackageConfigDiag(packageJsonPath: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR1013",
    message: `Node cannot load this module because '${packageJsonPath}' is an invalid package configuration (ERR_INVALID_PACKAGE_CONFIG)`,
    loc,
    milestone: "later",
    hint: "fix the nearest package.json so it contains valid JSON",
  };
}

/** The project's tsconfig disables strictNullChecks, which js-rust cannot
 * adopt: null and undefined are DISTINCT STATIC TYPES in the value model
 * (union arms with their own runtime representation) — with the knob off,
 * every type silently includes them and nothing about the model holds. The
 * config gate fails loudly instead of silently re-enabling the knob. */
/** True for the sync channel's surfaced Go panics: typescript-go wraps a
 * server-side panic into a thrown Error whose message starts "panic:" and
 * keeps the server intact (the prefetch fence's original finding). The
 * 2026-07-19 sweep's three upstream panics — the TupleType interface
 * conversion, the import.defer Debug failure, the 1e999 JSON marshal — all
 * arrive in this shape. */
export function isCheckerPanic(e: unknown): e is Error {
  return e instanceof Error && e.message.startsWith("panic:");
}

/** A Go panic inside the typescript-go checker reached through a query
 * about this source position. Upstream bugs from js-rust's point of view —
 * but js-rust still owes a source-anchored diagnostic, never a crashed
 * CLI. */
export function checkerPanicDiag(detail: string, loc: SrcLoc): ScrDiagnostic {
  // Go's encoding/json/v2 Hyrum-proofs its error strings: each process
  // coin-flips between "cannot" and "unable to" as the modal verb
  // (errorModalVerb over randomized map iteration), so the same panic
  // renders two ways across tsgo spawns. js-rust's output is deterministic;
  // pin one spelling before relaying.
  const stable = detail.replace(/\bunable to (marshal|unmarshal|handle)\b/g, "cannot $1");
  return {
    code: "JSR0004",
    message: `the TypeScript checker crashed answering a query here (an upstream typescript-go bug): ${stable}`,
    loc,
  };
}

/** An imported .json module whose text strict JSON.parse rejects (a leading
 * `//` comment line — the importAttributes11 shape). tsgo tolerates it, so
 * the JSR0001 passthrough never fires; Node itself refuses to import such a
 * module at runtime, and the honest answer is a source-anchored gate at the
 * import, never an uncaught parse throw. */
export function invalidJsonModuleDiag(fileName: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR0003",
    message: `imported JSON module '${fileName}' is not valid JSON (${detail})`,
    loc,
  };
}

export function strictNullChecksFloorDiag(configFile: string): ScrDiagnostic {
  return {
    code: "JSR0002",
    message:
      "this project's tsconfig disables strictNullChecks, which js-rust requires " +
      "(null and undefined are modeled as distinct static types; without the knob " +
      "every type silently includes them)",
    loc: { file: configFile, start: 0, end: 0 },
    hint: 'set "strictNullChecks": true (or "strict": true) in the project tsconfig',
  };
}

export function unsupportedTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  // `any` gets its own wording AND its own code: it is not an unsupported
  // value type but a construct with a DYNAMIC lowering — under --dynamic,
  // any-typed code runs in the embedded engine. This build didn't opt in,
  // so each site reports the choice: pay ~620KB, or stay static with
  // 'unknown' + a checked cast. The distinct code lets the coverage report
  // separate "runs with --dynamic" from "cannot compile". One voice with
  // JSR2010/JSR2012: same message shape, same cost figure, same
  // stay-static alternative shape.
  if (typeText === "any") {
    return {
      code: "JSR2011",
      message: `values of type 'any' run in the embedded dynamic engine, which this build does not include`,
      loc,
      milestone: "M4",
      hint: "build with --dynamic to run 'any'-typed code in the embedded engine (adds ~620KB to the binary), or stay static with 'unknown' and a checked cast ('x as T')",
    };
  }
  // The RESIDUAL type fence: the named families (generic signatures —
  // JSR2005, index signatures — JSR2006, overloads — JSR2007, intersections —
  // JSR2008, component fences — JSR2009, standard-library types — JSR2020)
  // all speak before badType reaches for this, so what lands here is the
  // remainder the registry entry enumerates: constructor objects and
  // library-derived or unresolved generic shapes.
  return {
    code: "JSR2001",
    message:
      `values of type '${typeText}' cannot be compiled yet ` +
      `(supported: number, string, boolean, arrays, Maps, Sets, RegExp, read-only Date values, functions, classes, records, unions of those, and 'unknown')`,
    loc,
    milestone: "M2",
  };
}

/** A type with a DYNAMIC representation but no static one — `any[]`,
 * records/functions with `any`-typed members, or a shipped-.d.ts type whose
 * values are island handles. The caller PROVED the claim by re-running
 * mapType with `dynamic: true` before choosing this wording, so the message
 * is a measured fact, not a guess. JSR2011 like the bare-`any` arm of
 * unsupportedTypeDiag (one dynamic-family code per story: this is the
 * "values of this TYPE run in the engine" story), and "runs in" voice like
 * JSR2012 — the value exists under --dynamic; the build just didn't opt in. */
export function requiresDynamicTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2011",
    message: `values of type '${typeText}' have no static representation but run in the embedded dynamic engine, which this build does not include`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to run these values in the embedded engine (adds ~620KB to the binary), or restate the type inside the static surface (https://scriptc.dev/limitations describes the boundary)",
  };
}

/** A value whose type keeps a GENERIC call signature (`let g: <T>(x: T) =>
 * T`, a stored generic function, a call result the checker left
 * higher-order generic): every compiled function is one concrete
 * signature, so a slot that keeps type parameters has no instance to hold
 * — the generic-value monomorphization rule, named instead of the generic
 * supported-types recitation. */
export function genericSignatureTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2005",
    message: `values of type '${typeText}' cannot be compiled: the signature keeps its type parameters, and a compiled function is always one concrete signature (generic functions monomorphize per pinned signature — declarations, methods, and never-reassigned bindings holding a generic arrow/function expression, an alias of a registered generic function, or a function initializer under a generic-signature annotation)`,
    loc,
    milestone: "M2",
    hint: "annotate the destination with a concrete signature (e.g. '(x: number) => number'), instantiate explicitly ('f<number>'), or call the generic function directly",
  };
}

/** An index-signature object type that STILL does not map: STRING and
 * NUMBER index signatures compile (declared fields + an overflow map for
 * undeclared keys, number keys canonicalized to their JS string spelling)
 * over the whole overflow-store value domain — data values, functions
 * (the command-registry pattern), Maps/Sets, nested index-signature
 * records, and 'unknown' — so reaching this means a symbol-keyed
 * signature, dual signatures with UNEQUAL value types, or a value type
 * with no representation at all (Dates, typed arrays beyond the domain,
 * lib API objects). The message points at the working alternatives. */
export function indexSignatureTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2006",
    message: `values of type '${typeText}' cannot be compiled: this index signature is outside the supported shape (string or number keys; values limited to numbers, strings, booleans, records, classes, arrays, unions, functions, Maps, Sets, RegExps, Promises, or 'unknown')`,
    loc,
    milestone: "M2",
    hint: "string- and number-keyed index signatures over the supported value types compile directly; symbol keys and dual signatures with unequal value types have no lowering",
  };
}

/** A value whose type declares TWO OR MORE call signatures (an overloaded
 * function type: `{ (x: "a"): string; (x: "b"): number }`, the on()-style
 * listener registries, overloaded stdlib functions stored as values): a
 * compiled function value is exactly one signature, so a multi-signature
 * slot has no instance to hold. CALLS of overloaded declarations resolve
 * per call site and compile — it is the VALUE position that fences. */
export function overloadedSignatureTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2007",
    message: `values of type '${typeText}' cannot be compiled: the type declares multiple call signatures (overloads), and a compiled function value is always one concrete signature`,
    loc,
    milestone: "M2",
    hint: "annotate the slot with the ONE signature the program actually calls (e.g. '(x: number) => string'), or wrap the overloaded function in a single-signature arrow",
  };
}

/** An intersection type that resolved to no lowering. The intersections
 * that DO compile never reach this: object-member intersections resolve
 * through the record path (`A & B` interns the combined shape), branded
 * primitives erase their literal marker shapes, function-with-properties
 * hybrids map to `%call` records, and mixin-instantiation intersections
 * resolve by chain structure to their pinned instantiation. What lands here
 * is the remainder — an intersection part outside those rules, or a mixin
 * intersection no chain pins. */
export function intersectionTypeDiag(typeText: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2008",
    message: `values of type '${typeText}' cannot be compiled: this intersection resolves to no runtime shape`,
    loc,
    milestone: "M2",
    hint: "restate the intersection as a single interface or type literal with the combined members; mixin-produced intersections compile where the mixin chain pins one instantiation",
  };
}

/** A SUPPORTED shape over a component type outside its slot: the Map/Set
 * key-value domains, array and tuple elements, union arms, function
 * parameters/returns, and record members. The container is not the blocker
 * — `detail` (computed by describeComponentBlocker/
 * describeRecordMemberBlocker in frontend/type-mapper.ts, which mirror mapType's
 * own rules) names the component and the slot it cannot fill. */
export function componentTypeDiag(typeText: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2009",
    message: `values of type '${typeText}' cannot be compiled: ${detail}`,
    loc,
    milestone: "M2",
    hint: "the outer shape is supported — the named component is the blocker; restate it inside the compilable set (number, string, boolean, arrays, Maps, Sets, RegExp, functions, classes, records, unions of those, and 'unknown')",
  };
}

/** A REACHED use of standard-library surface with no lowering — the scope
 * fence of the real-lib type world. The checker sees the full es2025
 * standard library, so `Symbol`, `new Date()`, `p.then(...)`, `Math.min`
 * with three arguments all TYPECHECK; each use site of surface (or a call
 * form of it) that nothing lowers reports here instead of the old minimal-
 * ambient "Cannot find name" — and never ICEs. `surface` names what was
 * used ('Symbol', 'Math.sumPrecise', 'new Date', 'string.normalize'). */
export function noLoweringDiag(
  surface: string,
  loc: SrcLoc,
  hint?: string,
  viaNodeTypes = false,
): ScrDiagnostic {
  // Same code, two provenances: with the project's @types/node adopted,
  // the checker also sees everything IT declares (Buffer, process.stdout,
  // fetch, the undici web globals, ...) — a reached use of node-typed
  // surface nothing lowers is the same fence, blamed at @types/node so the
  // report reads honestly ("typed by @types/node" — not "standard
  // library").
  return {
    code: "JSR2020",
    message: viaNodeTypes
      ? `'${surface}' is typed by @types/node but has no js-rust lowering yet`
      : `'${surface}' is part of the standard library types but has no js-rust lowering yet`,
    loc,
    milestone: "later",
    hint:
      hint ??
      (viaNodeTypes
        ? "the type checker sees everything @types/node declares, but only the supported surface compiles (https://scriptc.dev/limitations)"
        : "the type checker sees the full standard library, but only the supported surface compiles (https://scriptc.dev/limitations)"),
  };
}

/** Records are monomorphic structs, so a value's shape must match the
 * expected shape exactly OR narrow through the width-copy family
 * (recordWidthPlan / the overflow capture: target fields copied off the
 * source, extra fields dropped, per-field lifts). What reaches this is
 * the RESIDUE those rules decline — `detail`, when the classifier has a
 * pointed answer (describeRecordWidthBlocker), names the first blocking
 * rule instead of leaving two near-identical type prints to eyeball. */
export function recordShapeMismatchDiag(
  expectedText: string,
  actualText: string,
  loc: SrcLoc,
  detail?: string,
): ScrDiagnostic {
  return {
    code: "JSR2002",
    message:
      `record shapes must match exactly or width-coerce: expected '${expectedText}', got '${actualText}'` +
      (detail !== undefined ? ` — ${detail}` : ""),
    loc,
    milestone: "later",
    hint: "width subtyping compiles as a copy (each expected field copied off the source; extra fields drop) — this pair is outside the copy's rules; build a literal with exactly the expected fields instead",
  };
}

/** Union values carry a runtime tag assigned per-union: a value of one
 * union type flowing into a DIFFERENT union's slot re-tags at runtime when
 * every source arm has a home in the destination (`A | B` into `A | B | C`
 * — see unionRetagHelper). What this rejects is the remainder: a source arm
 * with no identical destination arm, where the value could not be
 * represented in the target union at all. */
export function unionMismatchDiag(
  expectedText: string,
  actualText: string,
  loc: SrcLoc,
): ScrDiagnostic {
  return {
    code: "JSR2003",
    message:
      `union types must match exactly: expected '${expectedText}', got '${actualText}' ` +
      `(a union re-tags into another union only when every arm of the source has an identical arm in the destination, or is a record/array that width-coerces into exactly one destination arm)`,
    loc,
    milestone: "later",
    hint: "narrow the value to a SINGLE arm first (a discriminant check, or '!== undefined'/'!== null' for unit arms); a plain arm value widens into any union that contains it, and a whole union widens into any union whose arms include the source's",
  };
}

/** A use of a binding whose DECLARATION did not compile: the declaration
 * site already carries the real diagnostic (a fenced type, a blocked
 * signature, an unsupported binding form), and every later reference falls
 * through the resolution steps because no local/global/function was ever
 * registered under the symbol. This cascade marker names the binding and
 * points back at the root cause instead of misreporting the reference as
 * an unsupported construct of its own. */
export function blockedBindingUseDiag(name: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2004",
    message: `uses of '${name}' inherit the blocker on its declaration`,
    loc,
    milestone: "later",
    hint: `the declaration of '${name}' did not compile — fix the diagnostic reported there and these sites clear with it`,
  };
}

/** An OPERATION on an `any`-typed value with no static lowering, in a
 * static build. The honest static subset of `any` compiles (bindings ride
 * the checked-dynamic tree — declarations, assignments, reads, equality,
 * typeof, truthiness, templates, calls through boxed functions), but the
 * operations that need JS's full coercion/mutation semantics (operators,
 * expando writes, computed member names, iteration) execute only in the
 * engine. Same code as the `any` type fence (JSR2011) so the coverage
 * report and the two-tier retry treat both as one dynamic-capable family:
 * the island lifts exactly these sites. */
export function anyOpRequiresDynamicDiag(feature: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2011",
    message: `${feature} on 'any'-typed values runs in the embedded dynamic engine, which this build does not include`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to run 'any'-typed code in the embedded engine (adds ~620KB to the binary), or stay static with 'unknown' and a checked cast ('x as T')",
  };
}

/** A construct that needs the embedded dynamic-island engine was used in a
 * static build. Static is the default and never silently embeds the engine
 * (~620KB); the fix is spelled out in the hint, not applied implicitly.
 * "Requires" (vs JSR2011/JSR2012's "runs in"): the construct is engine-only
 * — it has no static form to stay with, so the hint offers no alternative. */
export function requiresDynamicDiag(feature: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2010",
    message: `${feature} requires the embedded dynamic engine, which this build does not include`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to embed the engine (adds ~620KB to the binary); static builds never include it",
  };
}

/** An ambient API with an island-backed lowering (Math.*, number/string
 * methods beyond the static set, parseFloat, ...) was used in a static
 * build. Same contract as JSR2010, its own code so the coverage report can
 * name the construct: the call RUNS under --dynamic (the engine executes
 * it with JS-exact semantics); without the flag each use site reports the
 * choice instead of ICEing or failing at link time. */
export function requiresDynamicApiDiag(feature: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2012",
    message: `${feature} runs in the embedded dynamic engine, which this build does not include`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to run this call in the embedded engine (adds ~620KB to the binary); static builds never include it",
  };
}

/** An npm package import in a static build. The package's shipped JS has
 * exactly one execution home — the embedded engine — so the import itself
 * "requires" (JSR2010's voice); its own code so the coverage report can
 * attribute sites per package. */
export function requiresDynamicImportDiag(pkg: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2013",
    message: `importing '${pkg}' requires the embedded dynamic engine, which this build does not include — the package's implementation runs there`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to run npm package code in the embedded engine (adds ~620KB to the binary); static builds never include it",
  };
}

/** A USE SITE of a value whose type the package's .d.ts declares, in a
 * static build. Message names ONLY the package (never the type) so the
 * coverage report groups all of a package's sites into one line. */
export function requiresDynamicPackageDiag(pkg: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2013",
    message: `values from the '${pkg}' package run in the embedded dynamic engine, which this build does not include`,
    loc,
    milestone: "M4",
    hint: "build with --dynamic to run npm package code in the embedded engine (adds ~620KB to the binary); static builds never include it",
  };
}

/** Building the embedded npm runtime graph failed — the package's entry
 * or one of its internal modules can't resolve, or it needs a Node builtin
 * the island doesn't shim. Named per problem, at the import site. */
export function npmEmbedFailedDiag(detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR2030",
    message: `cannot embed npm package code: ${detail}`,
    loc,
    milestone: "later",
    hint: "the package's runtime JS is embedded at build time and executed in the island; packages that reach outside the shimmed builtins (events, path, fs, os, process, util, buffer, stream, crypto, zlib, url, assert, and the rest of `js-rust coverage`'s shimmed table — http/https clients and net/tls load too; http2 and worker_threads are the notable absences) do not run yet",
  };
}

/** comptime went wrong at evaluation time. The callback runs in an isolated
 * `node:vm` context inside the compiler's own Node process and its RESULT is
 * baked into the binary as a literal — everything that can fail at that
 * stage lands here with a specific detail: the callback threw, evaluation
 * exceeded the compile-time budget, or the returned value cannot be written
 * as a literal of the expected type (NaN/Infinity, undefined/null/functions,
 * shape mismatches — the detail names the offending path, dynCheck-style). */
export function comptimeFailedDiag(detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR1110",
    message: `comptime evaluation failed: ${detail}`,
    loc,
  };
}

/* ── SC4xxx: library-mode/profile refusals ─────────────────────────────────
 * The library-emission mode's own code block (design §5.4 + the ratified
 * SC4xxx range): neither preflight nor type rules nor backend coverage —
 * each refusal names the profile entry involved and the fix. Profile
 * teaching text no longer threads through individual factories: EVERY
 * library-mode refusal passes through one decoration pass
 * (library/fence-eval.ts's decorateLibraryRefusals — the JSR4004/JSR4005
 * rider generalized to any refusal code or manifest id), which attaches
 * the profile's text as the diagnostic's attributed `note`. */

/** JSR4001 — the profile file itself is malformed: parse errors, unknown
 * fields at meaning-changing positions, prefix violations, duplicate
 * symbols, bad C identifiers. Anchored at the profile file. */
export function libProfileDiag(detail: string, profilePath: string): ScrDiagnostic {
  return {
    code: "JSR4001",
    message: `library profile invalid: ${detail}`,
    loc: { file: profilePath, start: 0, end: 0 },
  };
}

/** JSR4002 — an export-map entry names something the entry module does not
 * export as a function value. */
export function libExportUnresolvedDiag(exportName: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4002",
    message: `library export '${exportName}' cannot be resolved: ${detail}`,
    loc,
    hint:
      "the export map may only name function declarations exported by the profile's ONE entry module; " +
      "a program with exports scattered across files writes a one-line facade module that re-exports them " +
      "and points the profile's entry at the facade",
  };
}

/** JSR4003 — a mapped export's parameter or return is outside the v1
 * marshalling classes, or does not fit the class the profile declared. */
export function libUnmappableSignatureDiag(
  exportName: string,
  position: string,
  detail: string,
  loc: SrcLoc,
): ScrDiagnostic {
  return {
    code: "JSR4003",
    message: `library export '${exportName}': ${position} ${detail}`,
    loc,
    hint:
      "marshalling classes: f64/u8/u32/i32 (TS number; the integer plumbing classes are param-only), i64/u64 (TS number, " +
      "prove-or-refuse at compile time — params and returns), bool, string, bytes (Uint8Array/Buffer), and a void return; " +
      "records and unions slot in when the contract-sidecar conversation (asks 2/3) lands — deferral, not permanent unsupport",
  };
}

/** JSR4004 — a mapped export is async or a generator: a synchronous ABI
 * entry cannot be either. The profile's teaching arrives via the shared
 * decoration pass (the "async" shared key or an JSR4004 key). */
export function libAsyncExportDiag(
  exportName: string,
  kind: "async" | "generator",
  loc: SrcLoc,
): ScrDiagnostic {
  return {
    code: "JSR4004",
    message: `library export '${exportName}' is ${kind === "async" ? "an async function" : "a generator"} — a profile entry is a synchronous ABI symbol`,
    loc,
    hint: "expose a synchronous facade function and map that instead",
  };
}

/** JSR4005 — the library module graph reaches event-loop or ambient-process
 * surface (async functions, generators, timers, sockets, signals, child
 * processes, ...): async_free is a v1 REQUIREMENT, derived from the module
 * graph, never observed at runtime. */
export function libAsyncSurfaceDiag(surface: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4005",
    message: `library mode requires an async_free module graph, and this graph reaches ${surface}`,
    loc,
    hint:
      "v1 library artifacts link no event loop, install no signal handlers, and create no threads — remove the surface from " +
      "everything the entry module reaches",
  };
}

/** JSR4008 — the ask-5 determinism denial: the profile fences a surface by
 * its surface-manifest id, and the compiled library module graph REACHES
 * it. Minted only for manifest entries the static tier compiles (a fenced
 * surface the tier refuses anyway keeps its own code, with the fence's
 * teaching riding that refusal as the note); anchored at the reaching
 * construct. `surfaceCode` is the diagnostic code the manifest entry
 * carries, when it carries one. */
export function libFenceDiag(
  profileName: string,
  surfaceId: string,
  surfaceName: string,
  loc: SrcLoc,
  surfaceCode?: string,
  teaching?: string,
): ScrDiagnostic {
  const diag: ScrDiagnostic = {
    code: "JSR4008",
    message: `the '${profileName}' profile fences '${surfaceId}' (${surfaceName}${surfaceCode !== undefined ? `, ${surfaceCode}` : ""}), and this library graph reaches it`,
    loc,
    hint:
      "the profile denies this surface at compile time (a determinism fence over the surface manifest's ids) — " +
      "remove the use from everything the entry module reaches, or lift the fence",
  };
  if (teaching !== undefined) diag.note = `from the '${profileName}' profile: ${teaching}`;
  return diag;
}

/** JSR4007 — a mapped export whose signature keeps type parameters: every
 * compiled function is one concrete signature (the JSR2005 monomorphization
 * rule, re-anchored at the profile entry). */
export function libGenericExportDiag(exportName: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4007",
    message: `library export '${exportName}' is generic — a profile entry needs one concrete compiled signature`,
    loc,
    hint:
      "pin a concrete instantiation in the entry (or facade) module and map that: " +
      "export const update_f64 = update<number>",
  };
}

/** JSR4009 — the contract sidecar cannot be projected: a profile
 * designation names nothing the entry declares, a designated type falls
 * outside the schema's closed vocabulary, or a contract convention const
 * is malformed. The sidecar records verdicts, never guesses — anything
 * unprojectable refuses with the offending declaration named. */
export function libSidecarDiag(detail: string, loc: SrcLoc, hint?: string): ScrDiagnostic {
  return {
    code: "JSR4009",
    message: `contract sidecar: ${detail}`,
    loc,
    hint:
      hint ??
      "the sidecar's type table speaks a closed vocabulary (bool, number, string/Uint8Array, optional, arrays, " +
      "named records, string-literal-union enums, and kind-tagged unions of object literals) read from the entry " +
      "module's exported declarations in source order",
  };
}

/** JSR4010 — a tabled or designated type's members gather from MORE THAN
 * ONE declaration site (interface merging, module augmentation, a
 * same-name exported declaration in another module): the merged member
 * order is a checker implementation detail no sidecar consumer can
 * reproduce from source, and declaration order IS the wire contract. The
 * teaching names every contributing site. */
export function libSidecarMergedDiag(name: string, sites: readonly string[], loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4010",
    message: `contract sidecar: '${name}' gathers members from ${sites.length} declaration sites (${sites.join(", ")}) — a tabled type's order must derive from ONE declaration site`,
    loc,
    hint:
      `merged declaration order is a checker implementation detail that no sidecar consumer can reproduce from source — ` +
      `collapse '${name}' into a single declaration and delete or rename the other site(s): ${sites.join(", ")}`,
  };
}

/** JSR4011 — a conditional or mapped type produces a tabled or designated
 * type: type-level computation has no author-visible declaration order,
 * so its member order cannot be the wire contract. */
export function libSidecarComputedDiag(name: string, which: "conditional" | "mapped", loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4011",
    message: `contract sidecar: '${name}' is produced by a ${which} type — a tabled or designated type needs literal, declaration-ordered members`,
    loc,
    hint:
      "table and arm order is wire contract read from the declaration site, and a computed type's member order is " +
      "checker evaluation, not source — spell the union's arms (or the record's fields) literally in one declaration",
  };
}
/** JSR4012 — the library-mode host-contract violation trap a generated
 * entry wrapper raises when an inbound value falls outside its marshalling
 * class's f64-exact range: a bytes buffer's declared length past 2^53−1
 * (no real buffer), or an i64/u64 parameter past ±(2^53−1) (ask 4 — the
 * value cannot ride f64 exactly, and silent rounding is a coercion the
 * author never wrote). In both shapes the host and the library disagree
 * about the call contract. A RUNTIME code, never a compile-time refusal:
 * it rides the structured trap-teaching message (library/trap-teaching.ts)
 * the wrapper delivers through the panic sink, alongside the trapping
 * export's C symbol and the profile's teaching and remediation text for
 * this code when the profile supplies them. */
export const LIB_INBOUND_BYTES_TRAP_CODE = "JSR4012";

/** JSR4013–JSR4019 — the library-mode runtime detected-trap family. RUNTIME
 * codes like JSR4012, never compile-time refusals: every trap the runtime
 * DETECTS in library mode reaches the panic sink as a structured
 * trap-teaching message (library/trap-teaching.ts's encoding), assembled by
 * the library trap funnel (scr_library.c) with the baseline human line
 * unchanged as field 0, one of these codes, and the trapping entry's
 * symbol; a profile may overlay teaching/remediation text per code through
 * the program TU's overlay table. The kinds are the runtime's ACTUAL trap
 * sites, classified by the funnel over the sites' message conventions:
 *
 *   JSR4013  escaped exception at an entry (the "Uncaught ..." renderer,
 *           scr_library_check_exc — declared entries do not throw)
 *   JSR4014  range trap ("js-rust: RangeError: ...": array/typed-array
 *           index out of bounds, pop() on empty, invalid count value)
 *   JSR4015  type trap ("js-rust: TypeError: ...": a keyed read miss on a
 *           result type that cannot say undefined)
 *   JSR4016  syntax trap ("js-rust: SyntaxError: ...": invalid regular
 *           expression at runtime construction)
 *   JSR4017  out of memory ("js-rust: out of memory")
 *   JSR4018  internal invariant failure ("js-rust: internal error: ...")
 *   JSR4019  other detected trap (the family's residual: environment
 *           failures like getcwd/os lookups, unsupported regex
 *           operations, circular-structure conversion, the RC audit)
 *   JSR4025  host callback invoked before registration ("js-rust: library
 *           callback ...": compiled code reached a profile-declared
 *           callback channel the host never registered through the
 *           profile's callback_register_symbol — a host-contract story
 *           like JSR4012, but the trap site is inside compiled code, so
 *           the funnel assembles it and field 2 names the entry the
 *           host called)
 *   JSR4026  library ABI entry invoked from a host callback ("js-rust:
 *           library entry ..."): the callback-time guard poisons the
 *           affected instance and the funnel assembles the attempted inner
 *           ABI symbol in field 2
 *
 * There is no arithmetic/div-by-zero kind: JS division never traps, so the
 * runtime has no such site. The list here is the compile-time face of the
 * family (profile overlay filtering); the funnel's classification table in
 * scr_library.c is the runtime face — keep the two in step. */
export const LIB_RUNTIME_TRAP_CODES = [
  "JSR4013",
  "JSR4014",
  "JSR4015",
  "JSR4016",
  "JSR4017",
  "JSR4018",
  "JSR4019",
  "JSR4025",
  "JSR4026",
] as const;

/** JSR4024 — a host-callback reference the profile cannot serve. Library
 * mode maps signature-only ambient function declarations onto the
 * profile's declared callback channels (the outbound seam: compiled code
 * delivers bytes and scalars to the embedder synchronously). When the
 * profile declares ANY callback, a call of a program-authored
 * signature-only declaration that names no channel — or whose TypeScript
 * signature does not fit the channel's declared classes — is a refusal,
 * never an inert ReferenceError lowering: the author reached for the
 * host seam and the profile does not provide it. Decorated with the
 * profile's JSR4024 teaching text like every library refusal. */
export function libCallbackDiag(name: string, detail: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4024",
    message: `library callback '${name}' cannot be compiled: ${detail}`,
    loc,
    hint:
      "profile-declared callbacks are the library's outbound seam: declare the channel in the profile's " +
      "'callbacks' array (name, params, returns) and keep the ambient TypeScript signature on the callback " +
      "marshalling classes — params f64/bool/string/bytes and the u8/u32/i32 plumbing classes, " +
      "returns f64/bool/u8/u32/i32/void; the host registers an implementation through the profile's " +
      "abi.callback_register_symbol before calling any entry that can reach the channel",
  };
}
/** JSR4020 — a bare npm specifier in a library graph naming a package that
 * fails the npm-static eligibility bar (own .d.ts, unminified shipped JS,
 * no build-transform markers) or whose static compilation the preflight
 * had to refuse. Library mode is STATIC-OR-REFUSE by construction: the
 * island/dynamic tier the executable lane falls back to does not exist on
 * this path (JSR4006's ground), so the refusal names the package, the
 * specific bar it missed, and the remedy. */
export function libNpmIneligibleDiag(pkg: string, reason: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR4020",
    message: `library mode compiles npm packages statically or not at all, and '${pkg}' cannot compile statically: ${reason}`,
    loc,
    hint:
      "library artifacts have no island/dynamic tier to fall back to — vendor the code you need from the package as project modules, or drop the dependency",
  };
}

/** JSR4021/JSR4022/JSR4023 — the ask-4 integer-boundary refusals, one code
 * per failed obligation (the §2.4 check order picks exactly one). Every
 * refusal carries the teaching triple: the SLOT (its sidecar slot path +
 * the declared class), the FAILED OBLIGATION with the observed evidence
 * (`detail` — the proven range, the may-be-NaN finding, or the spelling
 * and its f64 read-back), and the AUTHOR'S FIX (`fix` — the concrete
 * edit that states intent), anchored at the offending expression.
 * Profile teachings ride any of the three codes as the attributed note
 * via the shared decoration pass. */
export function libIntBoundaryDiag(
  path: string,
  cls: "i64" | "u64",
  obligation: "representability" | "wholeness" | "range",
  detail: string,
  fix: string,
  loc: SrcLoc,
): ScrDiagnostic {
  const code = obligation === "representability" ? "JSR4021" : obligation === "wholeness" ? "JSR4022" : "JSR4023";
  return {
    code,
    message: `integer slot '${path}' (${cls}) cannot be proven — ${obligation} failed: ${detail}`,
    loc,
    hint: fix,
  };
}

export function iceDiag(message: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "JSR9001",
    message: `internal compiler error: ${message} — please report this`,
    loc,
  };
}
