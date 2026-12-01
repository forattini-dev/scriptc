export const NAME = "cache-policy";
export async function collectPackageCaches(): Promise<string[]> {
  return ["npm", "cargo"];
}
export async function inspect(root: string): Promise<{ root: string; bytes: number }> {
  return { root, bytes: 42 };
}
export function isCacheMutatingProcess(name: string): boolean {
  return name === "cargo" || name === "npm";
}
export async function applyCacheMaintenance(actions: string[]): Promise<string[]> {
  return actions.map((action) => `done:${action}`);
}
