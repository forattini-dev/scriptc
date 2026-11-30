// Recker's MCP client annotates a ProtocolError with the JSON-RPC code and
// data through a structural cast:
// `(error as Error & { code?: number; data?: unknown }).code = ...`.
// Casts are erased: the writes land on the instance (a declared field and
// an expando property).
class ReckerError extends Error {
  retriable: boolean;
  constructor(message: string, retriable = false) {
    super(message);
    this.name = 'ReckerError';
    this.retriable = retriable;
  }
}
class ProtocolError extends ReckerError {
  protocol: string;
  code?: string | number;
  constructor(message: string, options: { protocol: string; code?: string | number }) {
    super(message, false);
    this.name = 'ProtocolError';
    this.protocol = options.protocol;
    this.code = options.code;
  }
}
function fromResponse(response: { error?: { code: number; message: string; data?: unknown } }): ProtocolError | undefined {
  if (!response.error) return undefined;
  const error = new ProtocolError(response.error.message, { protocol: 'mcp', code: 'pending' });
  (error as Error & { code?: number; data?: unknown }).code = response.error.code;
  (error as Error & { code?: number; data?: unknown }).data = response.error.data;
  return error;
}
const error = fromResponse({ error: { code: -32601, message: 'Method not found', data: { method: 'tools/list' } } });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loose = error as any;
console.log(error?.code, error?.protocol, JSON.stringify(loose.data), error instanceof ProtocolError, error?.message);
console.log(fromResponse({}) === undefined, loose.data.method, error?.name, error instanceof Error);
