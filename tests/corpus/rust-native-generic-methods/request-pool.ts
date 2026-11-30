// Recker's RequestPool: queued entries carry the caller's promise callbacks
// in a generic record, and a generic private method removes one by identity.
interface QueuedRequest<T> {
  fn: () => Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
}
class RequestPool {
  private queue: Array<QueuedRequest<any>> = [];
  run<T>(fn: () => Promise<T>, cancel: boolean): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const request: QueuedRequest<T> = { fn, resolve, reject };
      this.queue.push(request);
      if (cancel) {
        this._removeFromQueue(request);
        reject(new Error('aborted'));
      }
    });
  }
  private _removeFromQueue<T>(request: QueuedRequest<T>) {
    const index = this.queue.indexOf(request as QueuedRequest<unknown>);
    if (index >= 0) {
      this.queue.splice(index, 1);
    }
  }
  async drain(): Promise<number> {
    let done = 0;
    while (this.queue.length > 0) {
      const request = this.queue.shift()!;
      request.resolve(await request.fn());
      done++;
    }
    return done;
  }
}
async function main(): Promise<void> {
  const pool = new RequestPool();
  const first = pool.run(async () => 'one', false);
  const cancelled = pool.run(async () => 2, true).catch((error: Error) => `cancelled ${error.message}`);
  const third = pool.run(async () => 3, false);
  console.log('drained', await pool.drain());
  console.log(await first, await cancelled, await third);
}
void main();
