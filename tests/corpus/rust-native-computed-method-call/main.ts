// Recker's MCP diff tool calls `client[method.toLowerCase() as 'get'](url)`
// on an HTTP client instance; the method name is chosen at runtime.
class BaseClient {
  calls: string[] = [];
  protected record(verb: string, url: string): string {
    this.calls.push(verb);
    return `${verb.toUpperCase()} ${url}`;
  }
  head(url: string): string {
    return this.record('head', url);
  }
}
class Client extends BaseClient {
  get(url: string): string {
    return this.record('get', url);
  }
  post(url: string): string {
    return this.record('post', url);
  }
}
const client = new Client();
for (const method of ['GET', 'POST', 'HEAD']) {
  console.log(client[method.toLowerCase() as 'get']('/resource'));
}
console.log(client.calls.join(','));
try {
  const missing = 'patch';
  console.log(client[missing as 'get']('/x'));
} catch (error) {
  console.log((error as Error).name, (error as Error).message);
}
