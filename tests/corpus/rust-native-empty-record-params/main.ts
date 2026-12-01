// redskilled's ACP budget methods accept exactly an empty object, typed
// `Record<string, never>`, validated from an unknown request payload.
type EmptyParams = Record<string, never>;
function emptyParams(reason: string): (value: unknown) => EmptyParams {
  return (value) => {
    if (value === undefined || value === null) return {};
    if (typeof value !== "object" || Array.isArray(value) || Object.keys(value).length > 0) {
      throw new Error(`invalid params: ${reason}`);
    }
    return value as EmptyParams;
  };
}
const emptyBudgetParams: (value: unknown) => EmptyParams = emptyParams("no caller-controlled authority");
console.log(JSON.stringify(emptyBudgetParams(undefined)), JSON.stringify(emptyBudgetParams({})), Object.keys(emptyBudgetParams({})).length);
try {
  emptyBudgetParams({ project: "x" });
} catch (error) {
  console.log((error as Error).message);
}
