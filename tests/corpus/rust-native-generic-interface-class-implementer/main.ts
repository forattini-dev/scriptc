// Recker's cache plugin returns `new CacheResponse(response)` where the
// middleware result is `ReckerResponse` (another instantiation of the
// generic interface the class implements). Instances keep their identity,
// methods and getters through every instantiation of the interface.
interface ReckerResponse<T = unknown> {
  status: number;
  readonly ok: boolean;
  json<R = T>(): Promise<R>;
  clone(): ReckerResponse<T>;
}
class CacheResponse<T = unknown> implements ReckerResponse<T> {
  status: number;
  private body: string;
  constructor(status: number, body: string) {
    this.status = status;
    this.body = body;
  }
  get ok(): boolean {
    return this.status >= 200 && this.status < 300;
  }
  async json<R = T>(): Promise<R> {
    return JSON.parse(this.body) as R;
  }
  clone(): ReckerResponse<T> {
    return new CacheResponse<T>(this.status, this.body);
  }
}
type Middleware = (url: string) => Promise<ReckerResponse>;
const cached: Middleware = async (url) => {
  if (url.endsWith('/miss')) {
    return new CacheResponse(504, '{"error":"Gateway Timeout"}');
  }
  return new CacheResponse(200, `{"url":"${url}","hit":true}`);
};
const literal: ReckerResponse<{ n: number }> = {
  status: 201,
  ok: true,
  json: async <R>() => ({ n: 1 }) as R,
  clone() {
    return literal;
  },
};
async function main(): Promise<void> {
  for (const url of ['/a', '/miss']) {
    const response = await cached(url);
    const copy = response.clone();
    console.log(url, response.status, response.ok, JSON.stringify(await response.json()), copy !== response, copy instanceof CacheResponse);
  }
  const typed: ReckerResponse<{ url: string }> = new CacheResponse<{ url: string }>(200, '{"url":"/t"}');
  const body = await typed.json();
  console.log(body.url, typed.ok, typed instanceof CacheResponse, literal.status, (await literal.json()).n, literal.clone() === literal);
}
main();
