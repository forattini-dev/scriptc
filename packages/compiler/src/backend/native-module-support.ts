import { nativeEffectBackendDiagnostics } from "./native-effect-support.js";
import { nativeProxyBackendDiagnostics } from "./native-proxy-support.js";
import { nativeDateBackendDiagnostics } from "./native-date-support.js";
import { nativeCallableRecordBackendDiagnostics } from "./native-callable-record-support.js";
import { nativeBigIntBackendDiagnostics } from "./native-bigint-support.js";
import { nativeRegexBackendDiagnostics } from "./native-regex-support.js";
import type { ScrDiagnostic } from "../diagnostics/diagnostic.js";
import type { IrModule, IrType, SrcLoc } from "../ir/ir.js";
import { LlvmUnsupportedError } from "./llvm/unsupported.js";

/** Native module evaluation has a Rust implementation; other emitters must
 * refuse the metadata as well as the call so cached failures cannot be lost. */
export function nativeModuleBackendDiagnostics(
  mod: IrModule,
  backend: "c" | "llvm" | "rust",
): ScrDiagnostic[] {
  if (backend === "rust") return [];
  const regex = nativeRegexBackendDiagnostics(mod, backend);
  if (regex.length > 0) return regex;
  const proxies = nativeProxyBackendDiagnostics(mod, backend);
  if (proxies.length > 0) return proxies;
  const effects = nativeEffectBackendDiagnostics(mod, backend);
  if (effects.length > 0) return effects;
  const dates = nativeDateBackendDiagnostics(mod, backend);
  if (dates.length > 0) return dates;
  const bigints = nativeBigIntBackendDiagnostics(mod, backend);
  if (bigints.length > 0) return bigints;
  const callableRecords = nativeCallableRecordBackendDiagnostics(mod, backend);
  if (callableRecords.length > 0) return callableRecords;
  const records = new Map(mod.records?.map((shape) => [shape.id, shape]));
  const unions = new Map(mod.unions?.map((union) => [union.id, union]));
  const containsPromise = (type: IrType | undefined, boxed = false, seen = new Set<string>()): boolean => {
    if (!type) return false;
    if (type.kind === "promise") return true;
    if (type.kind === "func") return type.params.some(param => containsPromise(param, false, seen)) ||
      !boxed && containsPromise(type.ret, false, seen);
    if (type.kind === "array") return containsPromise(type.elem, boxed, seen);
    if (type.kind === "record" || type.kind === "union") {
      const key = `${type.kind}:${type.kind === "record" ? type.shapeId : type.unionId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return type.kind === "record"
        ? (records.get(type.shapeId)?.fields.some(field => containsPromise(field.type, boxed, seen)) ?? false) ||
          containsPromise(records.get(type.shapeId)?.indexValue, boxed, seen)
        : unions.get(type.unionId)?.arms.some(arm => containsPromise(arm, boxed, seen)) ?? false;
    }
    return false;
  };
  const containsDynamicBrand = (type: IrType | undefined, seen = new Set<string>()): boolean => {
    if (type === undefined) return false;
    if (type.kind === "regex" || type.kind === "url") return true;
    if (type.kind === "array" || type.kind === "set" || type.kind === "promise") {
      return containsDynamicBrand(type.kind === "array" || type.kind === "set" ? type.elem : type.inner, seen);
    }
    if (type.kind === "map") return containsDynamicBrand(type.key, seen) || containsDynamicBrand(type.value, seen);
    if (type.kind === "func") return type.params.some((param) => containsDynamicBrand(param, seen)) || containsDynamicBrand(type.ret, seen);
    if (type.kind === "record") {
      const key = `record:${type.shapeId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      const shape = records.get(type.shapeId);
      return shape !== undefined && (shape.fields.some((field) => containsDynamicBrand(field.type, seen)) || containsDynamicBrand(shape.indexValue, seen));
    }
    if (type.kind === "union") {
      const key = `union:${type.unionId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return unions.get(type.unionId)?.arms.some((arm) => containsDynamicBrand(arm, seen)) ?? false;
    }
    return false;
  };
  let loc = mod.functions.find((fn) => fn.syncModuleCacheGlobal !== undefined)?.loc;
  let feature = "native local module imports";
  const visit = (value: unknown): void => {
    if (loc !== undefined || value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const child of value) visit(child);
      return;
    }
    const node = value as { kind?: unknown; fn?: unknown; fnLength?: unknown; test?: unknown; type?: IrType; value?: { type?: IrType }; loc?: SrcLoc };
    const boxed = node.kind === "dynFrom" ? node.value?.type : undefined;
    if (node.kind === "dynCheck" && containsPromise(node.type) ||
        boxed && ["array", "record", "union", "func"].includes(boxed.kind) && containsPromise(boxed, true)) {
      feature = "checked-native Promise payload views";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "dynTest" && (node.test === "finite" || node.test === "nan" || node.test === "safeInteger")) {
      feature = "checked-dynamic Number predicates";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "dynTest" && (node.test === "regex" || node.test === "url")) {
      feature = "checked-dynamic builtin instanceof";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "dynFrom") {
      if (node.fnLength !== undefined) {
        feature = "checked-dynamic function arity metadata";
        loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
        return;
      }
      if (containsDynamicBrand(node.value?.type)) {
        feature = "checked-dynamic RegExp/URL values";
        loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
        return;
      }
    }
    if (node.kind === "libCall" && node.fn === "str.decodeUri") {
      feature = "decodeURI";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && node.fn === "buffer.fromDyn") {
      feature = "checked-native Buffer.from (libCall:buffer.fromDyn)";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && node.fn === "dyn.keySetComputed") {
      feature = "checked-native computed assignment (libCall:dyn.keySetComputed)";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && node.fn === "regex.replaceCaptures") {
      feature = "native regex replacement callback (libCall:regex.replaceCaptures)";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && node.fn === "dyn.keyDelete") {
      feature = "native property deletion (libCall:dyn.keyDelete)";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && (node.fn === "dns.promises.lookup" || node.fn === "dns.lookupAsync" || node.fn === "dns.lookupFamily")) {
      feature = `native ${node.fn}`;
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    if (node.kind === "libCall" && (node.fn === "module.import" || node.fn === "module.namespace" || node.fn === "promise.view")) {
      if (node.fn === "promise.view") feature = "Promise payload views";
      loc = node.loc ?? { file: mod.sourceFile, start: 0, end: 0 };
      return;
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(mod);
  return loc === undefined ? [] : [{
    code: "JSR3001",
    message: `the ${backend} backend does not support ${feature} yet; use --backend rust`,
    loc,
  }];
}

export function assertNativeModuleBackend(mod: IrModule, backend: "c" | "llvm"): void {
  const diagnostic = nativeModuleBackendDiagnostics(mod, backend)[0];
  if (diagnostic === undefined) return;
  const error = backend === "llvm"
    ? new LlvmUnsupportedError(diagnostic.message, diagnostic.loc)
    : new Error(diagnostic.message);
  error.message = diagnostic.message;
  throw error;
}
