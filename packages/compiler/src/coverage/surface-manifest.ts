import { InternalCompilerError } from "../errors.js";
/* The machine-readable surface manifest: what the static tier compiles at
 * this compiler version, projected MECHANICALLY from the tables that
 * already decide support — the diagnostics registry (diagnostic.ts), the
 * unsupported-syntax dispatch tables and stdlib/builtin lowering tables
 * (lowering/surfaces.ts), and the supported-builtin-module list
 * (frontend/builtin-modules.ts). Nothing here is hand-maintained: adding a table
 * row changes the manifest on the next generation, and the staleness test
 * (tests/harness/surface-manifest.test.ts) fails until the committed file
 * is regenerated (`pnpm manifest`).
 *
 * Schema (schemaVersion 1 — additive changes only; removals or meaning
 * changes bump the number):
 *   {
 *     schemaVersion: 1,
 *     compilerVersion: string,   // the exact published release version —
 *                                // a version pin matches this string
 *     coverage: string[],        // what is and is not projected (the
 *                                // manifest's own scope statement)
 *     entries: [{
 *       id: string,              // STABLE diff key: dotted path, lowercase
 *                                // kebab segments except verbatim member
 *                                // names ("stdlib.string.charCodeAt")
 *       kind: "syntax" | "stdlib" | "node-builtin" | "diagnostic-fence",
 *       name: string,            // human-readable surface name
 *       status: "static" | "dynamic-only" | "unsupported",
 *       backends: BackendId[] | "unknown",
 *                                // WHICH backends lower this entry —
 *                                // derived from the entry's libCall
 *                                // spellings and the per-backend
 *                                // recognition table, or "unknown" where
 *                                // the entry has no libCall linkage
 *       code?: "SC____",         // REQUIRED on every non-static entry:
 *                                // the diagnostic code the compiler
 *                                // raises where the refusal applies
 *       note?: string,           // constraints and remediation prose
 *     }]
 *   }
 *
 * Two properties are contract, not incidental shape: (1) compilerVersion
 * is the exact published version string, so external tooling can match a
 * pinned release; (2) every entry whose status is not "static" carries
 * the diagnostic code the compiler actually raises for it — the sampling
 * harness asserts refusals match entry codes. renderSurfaceManifest is
 * byte-deterministic: entries sort by id, keys are emitted in one fixed
 * order, and the output carries no timestamps or absolute paths. */
import { BACKEND_IDS, BACKEND_LIB_CALLS, type BackendId } from "./backend-libcalls.js";
/* Re-exported here so a consumer of the manifest reaches the backend
 * column and the generated table it is derived from through one module. */
export { BACKEND_IDS, BACKEND_LIB_CALLS, type BackendId } from "./backend-libcalls.js";
import type { IrLibFn } from "../ir/ir.js";
import { FENCE_CODES, UNSUPPORTED } from "../diagnostics/diagnostic.js";
import { FETCH_COMPAT_PROJECTION } from "../compat/fetch-profile.js";
import { NODE_COMPAT_MATRIX } from "../compat/node-matrix.js";
import { COMPAT_PROFILES } from "../compat/registry.js";
import {
  compatEvidenceKey,
  compatRowName,
  compatRowTargetLabel,
  compatTargetLabel,
  compatTargetList,
} from "../compat/profile-schema.js";
import { NODE24_URL_COMPAT_PROFILE } from "../compat/url-profile.js";
import { SUPPORTED_BUILTIN_MODULES, SUPPORTED_NODE_MODULES } from "../frontend/builtin-modules.js";
import {
  AMBIENT_SURFACE_FNS,
  ARRAY_METHODS,
  BUILTIN_MODULE_CONSTS,
  BUILTIN_MODULE_FENCE_HINTS,
  BUILTIN_MODULE_FN_ALIASES,
  BUILTIN_MODULE_FNS,
  COMPOUND_ASSIGN_OPS,
  ISLAND_SURFACE,
  MAP_METHODS,
  SET_COMBINE_METHODS,
  SET_METHODS,
  STATIC_MATH_FNS,
  STATIC_MATH_PROPS,
  STATIC_NUMBER_METHODS,
  STRING_INDEX_METHODS,
  STR_METHODS,
  UNSUPPORTED_EXPR,
  UNSUPPORTED_STMT,
} from "../frontend/lowering/surfaces.js";

export type SurfaceEntryKind = "syntax" | "stdlib" | "node-builtin" | "diagnostic-fence";

export type SurfaceEntryStatus = "static" | "dynamic-only" | "unsupported";

/** The backends that lower an entry, or "unknown" where the entry has no
 * libCall linkage to derive from — never a hand-written claim, and never
 * an empty list (an entry nothing lowers would be a tree inconsistency,
 * caught in generateSurfaceManifest's invariants). */
export type SurfaceEntryBackends = readonly BackendId[] | "unknown";

export interface SurfaceManifestEntry {
  id: string;
  kind: SurfaceEntryKind;
  name: string;
  status: SurfaceEntryStatus;
  backends: SurfaceEntryBackends;
  code?: string;
  note?: string;
}

export interface SurfaceManifest {
  schemaVersion: 1;
  compilerVersion: string;
  coverage: string[];
  entries: SurfaceManifestEntry[];
}

export const MANIFEST_SCHEMA_VERSION = 1;

/** The manifest's own scope statement: what the projection covers and —
 * just as load-bearing — what it deliberately leaves out, so absence is
 * never read as a support claim in either direction. */
const COVERAGE_NOTES: string[] = [
  "Entries are projected mechanically from the compiler's own decision tables: the diagnostics registry, the unsupported-syntax dispatch tables, the stdlib and node-builtin lowering tables, and the supported-builtin-module list. Nothing is hand-maintained; the manifest regenerates byte-identically from the source tree at this version.",
  "Absence from this manifest means 'not projected', never 'unsupported'. Surfaces lowered through dedicated code paths rather than tables are not yet projected: console, JSON, Promise/async and the timer surface, the net/http/tls/https/dgram/dns/assert/test/stream/readline module member surfaces, template literals, the regex slice, global functions (parseInt, parseFloat, isNaN, isFinite), and the process surface outside its ambient slice.",
  "The ambient-nondeterminism and ambient-authority surfaces the library sidecar's determinism attestation scans ARE projected even where they lower through dedicated code paths — the Date compositions (stdlib.date.*), perf_hooks' performance.now, and the process global's ambient reads and authority calls (node-builtin.process.*) — so a determinism fence can name every surface the attestation demotes on.",
  "stdlib and node-builtin member entries name surface whose LOWERED call forms are constrained (arity, argument shapes); declared call forms outside the lowered set are refused per site, with code JSR2020 for standard-library and node-builtin surface.",
  "Entries with status 'unsupported' or 'dynamic-only' describe where the named code is raised: forms of the construct outside the supported subset are refused with that code — not that every form of the named feature is refused. Supported forms appear as their own static entries where a table projects them.",
  "Entries with status 'dynamic-only' compile when the build embeds the dynamic engine (--dynamic); without the flag each use site is refused with the entry's code.",
  `The builtin-class compat profiles are censused against a MATRIX of Node runtimes, not one pin: ${compatTargetList(NODE_COMPAT_MATRIX).map((target) => `Node ${target.node}`).join(" and ")}, each reflected in its own right. A row's note names the runtimes whose reflected census contains it, so a row stamped with only one of them exists on that major alone. Adding a runtime to the matrix means running the reflection under it, never reading a changelog.`,
  `The engine-free fetch projection targets ${compatTargetList(FETCH_COMPAT_PROJECTION.targets).map(compatTargetLabel).join(" and ")}. Each projected row names the differential evidence that guards it; changing a pinned Node or Undici version is an explicit profile update.`,
  "The fetch profile also contains a runtime-reflected census of the selected fetch, abort, Headers, and readable-stream interfaces plus RequestInit/ResponseInit dictionary reads. Static, dynamic-only, and unsupported census rows are projected here; its explicitly out-of-scope metadata rows and adjacent-interface exclusions remain in the profile so absence is deliberate rather than ambiguous.",
  `The WHATWG URL projection targets ${compatTargetList(NODE24_URL_COMPAT_PROFILE.targets).map((target) => `Node ${target.node}`).join(" and ")}, whose reflections of these interfaces are identical. Its reflected census covers URL, URLSearchParams, and the search-params iterator: component READS, query operations, and the one writable component (the pathname setter) are projected as static rows with their differential corpus evidence, while the other nine component WRITES (setters), the members served only by the dynamic engine's own emulated URL class (origin, port, hash, username, password, toJSON), the URL statics, and the iterator-helper protocol are projected as their fenced rows.`,
  "Process-level diagnostic codes are not surface entries: JSR0001-JSR0004 are preflight gates, JSR1110 is a comptime evaluation failure, JSR3001/JSR3002 are backend/target tier refusals, JSR9001/JSR9002 are internal errors.",
  "Entry statuses are projected for the desktop targets. The mobile targets (aarch64-apple-ios, aarch64-apple-ios-simulator, aarch64-linux-android) compile library-mode archives only: the library-admissible surface (what JSR4005's async_free requirement and the library link set admit) is supported there, the executable lane refuses those triples with JSR3002, and no entry outside the library-admissible surface carries a mobile support claim. iOS archives build for iOS 15.0 on darwin hosts; Android archives build against NDK API level 26.",
  `The 'backends' column names WHICH code-generating backends (${BACKEND_IDS.join(", ")}) lower an entry — the artifact for reading how far the Rust backend has come against the C backend it is meant to replace. It is derived, never written: an entry projected from a lowering table that carries libCall spellings (the node-builtin module members with their alternate spellings, the static Math and number surfaces, and the ambient Date/perf_hooks/process rows) takes the backends whose emitter sources name EVERY one of its spellings; an entry with no libCall linkage is 'unknown'.`,
  "'unknown' in the 'backends' column means 'not derivable', never 'unsupported' and never 'supported everywhere'. It covers the entry classes that reach code generation through something other than a libCall: syntax entries, the string/array/map/set method surfaces (string methods lower to string INTRINSICS, a separate dispatch; array/map/set methods to container operations), the builtin-class compat profile rows (fetch, URL, events — censuses of runtime behavior, not lowering tables), the builtin-module constant reads (folded values, no call), the named module fence hints, and the diagnostic-fence entries (refusals, which every backend shares by construction because the frontend raises them before a backend is chosen).",
  "A derived 'backends' column rounds DOWN: a surface whose lowering picks between several libCall spellings (fs.readFileSync's string, Buffer, fd, and checked-dynamic forms) lists a backend only when that backend names all of them, so a partially-lowered surface reads as absent rather than as covered. The column is also a claim about SPELLINGS only — the per-site arity and argument-shape fences each emitter raises are outside it.",
  "No scheduling metadata is published; entry ids are the stable diff keys across releases.",
];

/** Stable kebab id segment from prose: quotes dropped, the parenthetical
 * tail dropped, non-alphanumeric runs collapsed to one dash. */
function kebab(text: string): string {
  return text
    .split(" (")[0]!
    .toLowerCase()
    .replace(/['"‘’“”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Compound-assignment operator ids: spelled names, never punctuation. */
const COMPOUND_OP_NAMES: Record<string, string> = {
  "+": "plus",
  "-": "minus",
  "*": "times",
  "/": "divide",
  "%": "remainder",
  "**": "exponent",
  "&": "bitwise-and",
  "|": "bitwise-or",
  "^": "bitwise-xor",
  "<<": "shift-left",
  ">>": "shift-right",
  ">>>": "shift-right-unsigned",
};

function arityNote(min: number, max: number): string {
  if (min === max) {
    return min === 0
      ? "the lowered call form takes no arguments"
      : `the lowered call form takes exactly ${min} argument${min === 1 ? "" : "s"}`;
  }
  return `the lowered call form takes ${min} to ${max} arguments`;
}

/** The `backends` column of an entry whose surface lowers through the
 * named libCall spellings: the backends that lower EVERY one of them.
 *
 * "Every", not "any", because the spellings of one surface are the call
 * FORMS the lowering picks between (readFileSync's string, Buffer, fd and
 * checked-dynamic forms are five spellings of one member). A backend that
 * lowers some of them covers the surface only in part, and the column has
 * one bit per backend — so the honest bit is the conservative one, and
 * the coverage notes say which way it rounds. */
function backendsForLibCalls(fns: readonly IrLibFn[]): readonly BackendId[] {
  return BACKEND_IDS.filter((backend) =>
    fns.every((fn) => BACKEND_LIB_CALLS[fn]?.includes(backend) === true),
  );
}

export function generateSurfaceManifest(compilerVersion: string): SurfaceManifest {
  const entries: SurfaceManifestEntry[] = [];
  /* Every entry is rebuilt here in the manifest's one key order, so the
   * serialization is byte-deterministic no matter how a call site spells
   * its object literal. `fns` is the entry's libCall linkage: given, the
   * backend column is derived from it; omitted, the entry has no libCall
   * to derive from and the column is "unknown". */
  const add = (e: Omit<SurfaceManifestEntry, "backends">, fns?: readonly IrLibFn[]): void => {
    entries.push({
      id: e.id,
      kind: e.kind,
      name: e.name,
      status: e.status,
      backends: fns === undefined ? "unknown" : backendsForLibCalls(fns),
      ...(e.code !== undefined ? { code: e.code } : {}),
      ...(e.note !== undefined ? { note: e.note } : {}),
    });
  };

  // ── syntax: the unsupported-syntax dispatch tables ────────────────────
  // Keys are numeric SyntaxKind values whose reverse mapping is unreliable
  // (First*/Last* aliases win), so ids derive from the entry's own feature
  // text — the registry feature when the row carries no override.
  for (const table of [UNSUPPORTED_STMT, UNSUPPORTED_EXPR]) {
    for (const entry of Object.values(table)) {
      const name = entry.feature ?? UNSUPPORTED[entry.code]!.feature;
      add({
        id: `syntax.${kebab(name)}`,
        kind: "syntax",
        name,
        status: "unsupported",
        code: entry.code,
      });
    }
  }

  // ── syntax: compound assignment (the one positive syntax table) ───────
  for (const op of Object.values(COMPOUND_ASSIGN_OPS)) {
    add({
      id: `syntax.compound-assignment.${COMPOUND_OP_NAMES[op]!}`,
      kind: "syntax",
      name: `compound assignment operator '${op}='`,
      status: "static",
      note: `compiles over the operand types the '${op}' operator supports`,
    });
  }
  for (const [id, name, note] of [
    ["async-generators", "typed async generator functions and methods", "lazy bodies with queued next/return/throw requests, await, direct yield, and Node-compatible completion promises"],
    ["for-await-async-generators", "for await over typed async generators", "awaits each IteratorResult and closes the generator on early break"],
    ["using-declarations", "block- and function-scoped using declarations", "LIFO disposal on normal and abrupt scope exit through [Symbol.dispose]"],
    ["await-using-declarations", "block- and function-scoped await using declarations", "LIFO asynchronous disposal through [Symbol.asyncDispose], with synchronous fallback"],
    ["for-using-of", "for (using ... of ...) over arrays", "each array element is disposed at the end of its iteration, including break and continue paths"],
    ["finally-abrupt-completions", "abrupt completions through finally", "return, throw, break, continue, and labeled jumps run crossed finally blocks; a finally completion replaces the pending one"],
  ] as const) {
    add({ id: `syntax.${id}`, kind: "syntax", name, status: "static", note });
  }

  // ── stdlib: string / array / map / set method surfaces ────────────────
  for (const [name, entry] of Object.entries(STR_METHODS)) {
    add({
      id: `stdlib.string.${name}`,
      kind: "stdlib",
      name: `string.prototype.${name}`,
      status: "static",
      note: arityNote(entry.minArgs, entry.maxArgs),
    });
  }
  for (const name of STRING_INDEX_METHODS) {
    add({ id: `stdlib.string.${name}`, kind: "stdlib", name: `string.prototype.${name}`, status: "static", note: arityNote(0, 1) });
  }
  for (const name of [...ARRAY_METHODS]) {
    add({ id: `stdlib.array.${name}`, kind: "stdlib", name: `Array.prototype.${name}`, status: "static" });
  }
  for (const name of [...MAP_METHODS]) {
    add({ id: `stdlib.map.${name}`, kind: "stdlib", name: `Map.prototype.${name}`, status: "static" });
  }
  for (const name of [...SET_METHODS]) {
    add({ id: `stdlib.set.${name}`, kind: "stdlib", name: `Set.prototype.${name}`, status: "static" });
  }
  for (const name of [...SET_COMBINE_METHODS]) {
    add({
      id: `stdlib.set.${name}`,
      kind: "stdlib",
      name: `Set.prototype.${name}`,
      status: "static",
      note: "compiles over Set receivers with Set arguments (the general ReadonlySetLike argument forms are refused per site)",
    });
  }

  // ── stdlib: the Math surface — static table first, island remainder ───
  const mathNames = new Set([...Object.keys(STATIC_MATH_FNS), ...Object.keys(ISLAND_SURFACE.math.fns)]);
  for (const name of mathNames) {
    const stat = STATIC_MATH_FNS[name];
    const island = ISLAND_SURFACE.math.fns[name];
    if (stat !== undefined) {
      add({
        id: `stdlib.math.${name}`,
        kind: "stdlib",
        name: `Math.${name}`,
        status: "static",
        // Only the island overlap earns a tail: the tables prove where the
        // untabled arities go there. Elsewhere untabled shapes may have
        // their own special-cased lowerings (Math.min/max over one array
        // spread), so no claim is made about them.
        note: name === "hypot"
          ? "compiles statically at any arity, including number[] spreads"
          : `compiles statically at arity ${stat.arity}` +
            (island !== undefined
              ? "; other declared call shapes run only in the embedded dynamic engine (JSR2012 without --dynamic)"
              : ""),
      }, [stat.fn]);
    } else {
      add({ id: `stdlib.math.${name}`, kind: "stdlib", name: `Math.${name}`, status: "dynamic-only", code: "JSR2012" });
    }
  }
  const mathProps = new Set([
    ...Object.keys(STATIC_MATH_PROPS),
    ...Object.keys(ISLAND_SURFACE.math.props),
  ]);
  for (const name of mathProps) {
    if (STATIC_MATH_PROPS[name] !== undefined) {
      add({
        id: `stdlib.math.${name}`,
        kind: "stdlib",
        name: `Math.${name}`,
        status: "static",
        note: "folds to the ECMAScript constant's exact f64 value at compile time",
      });
    } else {
      add({ id: `stdlib.math.${name}`, kind: "stdlib", name: `Math.${name}`, status: "dynamic-only", code: "JSR2012" });
    }
  }
  const numberNames = new Set([
    ...Object.keys(STATIC_NUMBER_METHODS),
    ...Object.keys(ISLAND_SURFACE.number),
  ]);
  for (const name of numberNames) {
    const stat = Object.hasOwn(STATIC_NUMBER_METHODS, name)
      ? STATIC_NUMBER_METHODS[name]
      : undefined;
    if (stat !== undefined) {
      add({
        id: `stdlib.number.${name}`,
        kind: "stdlib",
        name: `number.prototype.${name}`,
        status: "static",
        note: arityNote(stat.minArgs, stat.maxArgs),
      }, stat.fns);
    } else {
      add({
        id: `stdlib.number.${name}`,
        kind: "stdlib",
        name: `number.prototype.${name}`,
        status: "dynamic-only",
        code: "JSR2012",
      });
    }
  }
  for (const name of Object.keys(ISLAND_SURFACE.string)) {
    if (STRING_INDEX_METHODS.has(name)) continue;
    add({
      id: `stdlib.string.${name}`,
      kind: "stdlib",
      name: `string.prototype.${name}`,
      status: "dynamic-only",
      code: "JSR2012",
    });
  }
  // ISLAND_SURFACE.globals (parseFloat, isFinite) is deliberately NOT
  // projected: those globals also lower statically over exactly-typed
  // arguments through untabled call paths, so neither status would be
  // truthful from the island table alone — the coverage notes carry the
  // exclusion.

  // ── node-builtin: modules, members, constants, named fences ───────────
  const moduleId = (mod: string): string => `node-builtin.${mod.split("/").join(".")}`;
  for (const mod of SUPPORTED_BUILTIN_MODULES) {
    const prefixOnly = !SUPPORTED_NODE_MODULES.includes(mod);
    add({
      id: moduleId(mod),
      kind: "node-builtin",
      name: prefixOnly ? `node:${mod}` : mod,
      status: "static",
      note: prefixOnly
        ? "recognized module (node:-prefixed specifier only, matching Node)"
        : "recognized module (bare and node:-prefixed specifiers)",
    });
  }
  for (const [mod, members] of Object.entries(BUILTIN_MODULE_FNS)) {
    for (const [member, row] of Object.entries(members!)) {
      // The member's surface is its table row PLUS the alternate spellings
      // the dispatch special-cases around it (the Buffer/fd/options forms):
      // the same set the fence detector and the determinism attestation
      // witness a member's reach through.
      const aliases = BUILTIN_MODULE_FN_ALIASES[mod]?.[member] ?? [];
      add({
        id: `${moduleId(mod)}.${member}`,
        kind: "node-builtin",
        name: `${mod}.${member}`,
        status: "static",
      }, [row!.fn, ...aliases]);
    }
  }
  for (const [mod, members] of Object.entries(BUILTIN_MODULE_CONSTS)) {
    for (const member of Object.keys(members!)) {
      add({
        id: `${moduleId(mod)}.${member}`,
        kind: "node-builtin",
        name: `${mod}.${member}`,
        status: "static",
        note: "constant value read",
      });
    }
  }
  for (const [mod, members] of Object.entries(BUILTIN_MODULE_FENCE_HINTS)) {
    for (const [member, hint] of Object.entries(members!)) {
      add({
        id: `${moduleId(mod)}.${member}`,
        kind: "node-builtin",
        name: `${mod}.${member}`,
        status: "unsupported",
        code: "JSR2020",
        ...(hint !== undefined ? { note: hint } : {}),
      });
    }
  }

  // ── builtin-class compat profiles: explicit, versioned censuses ───────
  // Every profile in the registry projects the same way: supported
  // operations and dictionary members become static rows carrying their
  // differential evidence, the reflected inventory's refused rows become
  // the fenced rows, and each note is stamped with the runtime the
  // profile was censused under.
  for (const profile of COMPAT_PROFILES) {
    const target = compatTargetLabel(profile.targets.primary);
    for (const operation of profile.operations) {
      const evidence = operation.evidence.map(compatEvidenceKey);
      add({
        id: operation.id,
        kind: "stdlib",
        name: operation.name,
        status: "static",
        note:
          `${target}; facets: ${operation.facets.join(", ")};` +
          (operation.scope !== undefined ? ` supported scope: ${operation.scope};` : "") +
          " " +
          `differential evidence: ${evidence.join(", ")}`,
      });
    }
    for (const option of profile.options) {
      const evidence = option.evidence.map(compatEvidenceKey);
      add({
        id: option.id,
        kind: "stdlib",
        name: option.name,
        status: "static",
        note:
          `${target}; conversion: ${option.conversion}; ` +
          `differential evidence: ${evidence.join(", ")}`,
      });
    }
    for (const row of profile.inventory.entries) {
      if (row.status !== "dynamic-only" && row.status !== "unsupported") continue;
      if (row.code === undefined || row.reason === undefined) {
        throw new InternalCompilerError(
          `non-static ${profile.id} inventory row '${row.id}' is incomplete`,
        );
      }
      add({
        id: row.id,
        kind: "stdlib",
        name: compatRowName(row),
        status: row.status,
        code: row.code,
        // Shared rows stamp the primary; a row the matrix disagrees on
        // stamps exactly the runtimes whose census contains it, so
        // "Node 26 only" is readable off the manifest itself.
        note: `${compatRowTargetLabel(profile.targets, row)}; ${row.reason}`,
      });
    }
  }

  // ── ambient dedicated-path surfaces: the attestation's ground ─────────
  // Date/perf_hooks/process rows from the one ambient table — each entry
  // is fenceable by construction (its row carries the reach-witnessing
  // libCall spellings the fence detector uses).
  for (const row of AMBIENT_SURFACE_FNS) {
    add({
      id: row.id,
      kind: row.kind,
      name: row.name,
      status: "static",
      ...(row.note !== undefined ? { note: row.note } : {}),
    }, row.fns);
  }

  // ── diagnostic-fence: the enumerable refusal codes ─────────────────────
  for (const [code, entry] of Object.entries(UNSUPPORTED)) {
    add({
      id: `diagnostic.${code.toLowerCase()}`,
      kind: "diagnostic-fence",
      name: entry.feature,
      status: "unsupported",
      code,
      ...(entry.hint !== undefined ? { note: entry.hint } : {}),
    });
  }
  for (const [code, entry] of Object.entries(FENCE_CODES)) {
    if (code in UNSUPPORTED) throw new InternalCompilerError(`diagnostic code ${code} is in both UNSUPPORTED and FENCE_CODES`);
    add({
      id: `diagnostic.${code.toLowerCase()}`,
      kind: "diagnostic-fence",
      name: entry.name,
      status: entry.status,
      code,
    });
  }

  // ── invariants, then the stable order ──────────────────────────────────
  const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.id)) throw new InternalCompilerError(`duplicate manifest id: ${e.id}`);
    seen.add(e.id);
    if (e.status !== "static" && e.code === undefined) {
      throw new InternalCompilerError(`manifest entry ${e.id} has status ${e.status} but no diagnostic code`);
    }
    if (e.code !== undefined && !/^JSR\d{4}$/.test(e.code)) {
      throw new InternalCompilerError(`manifest entry ${e.id} has a malformed code: ${e.code}`);
    }
    // An empty derived column would say "no backend lowers this" — for a
    // surface projected from a libCall spelling that is a tree
    // inconsistency, not a publishable row. "unknown" is the only way an
    // entry may decline to answer.
    if (e.backends !== "unknown") {
      if (e.backends.length === 0) {
        throw new InternalCompilerError(`manifest entry ${e.id} derives an empty backend column`);
      }
      const order = e.backends.map((backend) => BACKEND_IDS.indexOf(backend));
      if (order.some((index, at) => index < 0 || (at > 0 && index <= order[at - 1]!))) {
        throw new InternalCompilerError(`manifest entry ${e.id} has a disordered backend column`);
      }
    }
  }
  entries.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  return {
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    compilerVersion,
    coverage: COVERAGE_NOTES,
    entries,
  };
}

/** The manifest's one serialization: key order fixed by construction,
 * two-space indent, trailing newline — byte-identical for the same tree
 * and version on every platform. */
export function renderSurfaceManifest(manifest: SurfaceManifest): string {
  return JSON.stringify(manifest, null, 2) + "\n";
}
