// Set.prototype.forEach on a typed Set (grpc-js's ORCA data watchers):
// live insertion-order iteration with (value, value, set) and thisArg.
interface Watcher {
  name: string;
  onMetricsUpdate(report: string): void;
}
const seen: string[] = [];
const watchers = new Set<Watcher>();
const make = (name: string): Watcher => ({
  name,
  onMetricsUpdate(report: string) {
    seen.push(`${name}:${report}`);
  },
});
const a = make('a');
const b = make('b');
watchers.add(a);
watchers.add(b);
watchers.forEach((watcher) => watcher.onMetricsUpdate('r1'));
console.log(seen.join(','));
const numbers = new Set<number>([1, 2, 3]);
const visited: number[] = [];
numbers.forEach(function (this: { scale: number }, value, key, set) {
  visited.push(value * this.scale, key === value ? 1 : 0, set === numbers ? 1 : 0);
  if (value === 1) {
    set.delete(2);
    set.add(4);
  }
}, { scale: 10 });
console.log(visited.join(','), numbers.size);
