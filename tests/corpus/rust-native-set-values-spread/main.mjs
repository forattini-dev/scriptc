// The ACP SDK's Connection: handlers come from a static array and a Set of
// dynamically registered ones, spread together for each incoming message.
class Connection {
  constructor() {
    this.staticHandlers = [(message) => (message.method === 'ping' ? 'pong' : undefined)];
    this.dynamicHandlers = new Set();
  }
  register(handler) {
    this.dynamicHandlers.add(handler);
    return () => this.dynamicHandlers.delete(handler);
  }
  process(message) {
    const seen = [];
    for (const handler of [...this.staticHandlers, ...this.dynamicHandlers.values()]) {
      const result = handler(message);
      if (result !== undefined) seen.push(result);
    }
    return seen.join(',');
  }
}
const connection = new Connection();
const unregister = connection.register((message) => `dyn:${message.method}`);
connection.register((message) => (message.method === 'ping' ? 'second' : undefined));
console.log(connection.process({ method: 'ping' }), connection.process({ method: 'other' }));
unregister();
console.log(connection.process({ method: 'ping' }), [...connection.dynamicHandlers.keys()].length);
