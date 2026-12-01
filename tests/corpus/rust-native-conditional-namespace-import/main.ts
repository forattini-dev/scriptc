// red-dev's reclaim command: `const cachePolicy = enabled ? await
// import("./cache-policy.ts") : null`, then namespace calls behind guards.
interface Invocation { packageCaches?: boolean; buildCache?: boolean }
async function reclaim(enabled: boolean, buildCache: boolean): Promise<void> {
  const inv: Invocation = { packageCaches: enabled, buildCache };
  const cachePolicy = inv.packageCaches || inv.buildCache ? await import("./policy.ts") : null;
  let writers = 0;
  for (const name of ["cargo", "node"]) if (cachePolicy?.isCacheMutatingProcess(name)) writers++;
  if (cachePolicy) console.log("maintenance", (await cachePolicy.applyCacheMaintenance(["gc"])).join(","), writers);
  const packageCaches = inv.packageCaches && cachePolicy ? await cachePolicy.collectPackageCaches() : [];
  const cargo = buildCache && cachePolicy ? await cachePolicy.inspect("/work") : null;
  console.log(packageCaches.join(","), cargo ? `${cargo.root}:${cargo.bytes}` : "none", cachePolicy ? cachePolicy.NAME : "off");
}
reclaim(true, true)
  .then(() => reclaim(true, false))
  .then(() => reclaim(false, true));
