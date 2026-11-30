// Overloaded instance methods: the body-less overloads are call views of one
// implementation, which owns the runtime ABI. Calls through each overload, a
// generic overload, inheritance and `this` must behave exactly as in Node.
interface RequestOptions {
  headers?: Record<string, string>;
  timeout?: number;
}

interface Reply<T> {
  method: string;
  path: string;
  body: string;
  timeout: number;
  data: T;
}

class Client {
  private calls = 0;
  private readonly base: string;

  constructor(base: string) {
    this.base = base;
  }

  private send<T>(method: string, path: string, body: unknown, options: RequestOptions): Reply<T> {
    this.calls++;
    const text = body === undefined ? "none" : typeof body === "string" ? body : JSON.stringify(body);
    return {
      method,
      path: this.base + path,
      body: text,
      timeout: options.timeout ?? 0,
      data: { calls: this.calls } as T,
    };
  }

  post<T = unknown>(path: string, options?: RequestOptions): Reply<T>;
  post<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Reply<T>;
  post<T = unknown>(path: string, body?: unknown, options: RequestOptions = {}): Reply<T> {
    return this.send<T>("POST", path, body, options);
  }

  describe(value: number): string;
  describe(value: string): string;
  describe(value: boolean, label: string): string;
  describe(value: number | string | boolean, label?: string): string {
    const prefix = label === undefined ? "" : label + ":";
    return prefix + typeof value + "=" + String(value);
  }

  invert(value: string): number;
  invert(value: number): string;
  invert(value: string | number): string | number {
    return typeof value === "string" ? value.length : "#".repeat(value);
  }

  summary(): string {
    return this.describe(this.calls) + " " + this.describe("done") + " " + this.describe(true, "ok");
  }
}

class TracedClient extends Client {
  trace(path: string): string {
    const reply = this.post<{ calls: number }>(path, { note: "traced" }, { timeout: 5 });
    return reply.method + " " + reply.path + " " + reply.body + " calls=" + reply.data.calls;
  }
}

const client = new Client("https://api.test");
const first = client.post("/a");
console.log(first.method, first.path, first.body, first.timeout);
const second = client.post<{ calls: number }>("/b", "<xml/>", { timeout: 30 });
console.log(second.path, second.body, second.timeout, second.data.calls);
const third = client.post("/c", { headers: { accept: "json" } });
console.log(third.path, third.body, third.timeout);

console.log(client.describe(42));
console.log(client.describe("text"));
console.log(client.describe(false, "flag"));

const length: number = client.invert("hello");
const hashes: string = client.invert(3);
console.log(length + 1, hashes + "!");

console.log(client.summary());

const traced = new TracedClient("http://local");
console.log(traced.trace("/t"));
console.log(traced.describe(7), traced.invert(2));

class Units {
  static scale(value: number): number;
  static scale(value: string): string;
  static scale(value: number | string): number | string {
    return typeof value === "number" ? value * 10 : value + "0";
  }

  static label(count: number): string;
  static label(count: number, unit: string): string;
  static label(count: number, unit = "item"): string {
    return count + " " + unit + (count === 1 ? "" : "s");
  }
}

const scaled: number = Units.scale(4);
const padded: string = Units.scale("4");
console.log(scaled + 1, padded + "!");
console.log(Units.label(1), Units.label(3, "byte"));
