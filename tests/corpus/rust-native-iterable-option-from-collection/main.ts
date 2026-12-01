// redskilled's worker launch: `liveWorkerIds: workers.keys()` fills an
// `Iterable<string>` option that the launcher drains into a Set.
interface LaunchOptions {
  readonly spec: string;
  readonly liveWorkerIds?: Iterable<string>;
}
function mintHostWorkerId(liveWorkerIds: Iterable<string>, now: number): string {
  const live = new Set(liveWorkerIds);
  let bornAt = now;
  while (live.has(`w${bornAt}`)) bornAt += 1;
  return `w${bornAt}`;
}
function launch(options: LaunchOptions): string {
  return `${options.spec}:${mintHostWorkerId(options.liveWorkerIds ?? [], 10)}`;
}
const workers = new Map<string, number>([["w10", 1], ["w11", 2]]);
console.log(launch({ spec: "a", liveWorkerIds: workers.keys() }));
console.log(launch({ spec: "b" }));
const tags = new Set(["w10"]);
console.log(launch({ spec: "c", liveWorkerIds: tags }), launch({ spec: "d", liveWorkerIds: ["w10", "w11", "w12"] }));
