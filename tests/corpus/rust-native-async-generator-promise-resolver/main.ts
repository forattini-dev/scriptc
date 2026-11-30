// Recker's WebSocket client iterates messages with an async generator that
// awaits `new Promise<WebSocketMessage | null>((resolve) => { resolveNext = resolve; })`.
// Producers push to the queue or settle the pending resolver; null ends the
// stream.
interface WebSocketMessage {
  data: string | Uint8Array | ArrayBuffer | Blob;
  seq: number;
}
class Channel {
  private queue: WebSocketMessage[] = [];
  private resolveNext: ((value: WebSocketMessage | null) => void) | null = null;
  private closed = false;
  push(message: WebSocketMessage): void {
    if (this.resolveNext) {
      const resolve = this.resolveNext;
      this.resolveNext = null;
      resolve(message);
    } else {
      this.queue.push(message);
    }
  }
  close(): void {
    this.closed = true;
    if (this.resolveNext) {
      const resolve = this.resolveNext;
      this.resolveNext = null;
      resolve(null);
    }
  }
  async *messages(): AsyncGenerator<WebSocketMessage> {
    while (true) {
      if (this.queue.length > 0) {
        yield this.queue.shift()!;
      } else {
        if (this.closed) break;
        const msg = await new Promise<WebSocketMessage | null>((resolve) => {
          this.resolveNext = resolve;
        });
        if (msg) {
          yield msg;
        } else {
          break;
        }
      }
    }
  }
}
const channel = new Channel();
channel.push({ data: 'queued', seq: 0 });
setTimeout(() => channel.push({ data: 'later', seq: 1 }), 5);
setTimeout(() => channel.push({ data: new Uint8Array([1, 2]), seq: 2 }), 10);
setTimeout(() => channel.close(), 15);
(async () => {
  const seen: string[] = [];
  for await (const message of channel.messages()) {
    seen.push(`${message.seq}:${typeof message.data === 'string' ? message.data : 'binary'}`);
  }
  console.log(seen.join(' '), 'done');
})();
