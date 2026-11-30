// Recker's client exposes
// `onRuntimeEvent<K extends RuntimeEventName>(name: K, handler: (event: RuntimeEventPayloads[K]) => void)`.
interface RuntimeEventPayloads {
  request: { url: string; method: string };
  retry: { attempt: number; delay: number };
}
type RuntimeEventName = keyof RuntimeEventPayloads;
class Client {
  private listeners = new Map<string, Array<(event: unknown) => void>>();
  onRuntimeEvent<K extends RuntimeEventName>(name: K, handler: (event: RuntimeEventPayloads[K]) => void): () => void {
    const list = this.listeners.get(name) ?? [];
    list.push(handler as (event: unknown) => void);
    this.listeners.set(name, list);
    return () => {
      const current = this.listeners.get(name) ?? [];
      this.listeners.set(name, current.filter((entry) => entry !== handler));
    };
  }
  emit<K extends RuntimeEventName>(name: K, event: RuntimeEventPayloads[K]): number {
    const list = this.listeners.get(name) ?? [];
    for (const listener of list) listener(event);
    return list.length;
  }
}
const client = new Client();
const stop = client.onRuntimeEvent('request', (event) => console.log('request', event.method, event.url));
client.onRuntimeEvent('retry', (event) => console.log('retry', event.attempt, event.delay));
console.log(client.emit('request', { url: '/a', method: 'GET' }), client.emit('retry', { attempt: 2, delay: 100 }));
stop();
console.log(client.emit('request', { url: '/b', method: 'POST' }));
