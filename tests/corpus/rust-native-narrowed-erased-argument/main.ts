// Recker's security grader reads headers through
// `normalizeHeaders(input): { get(name): string | null }` (a Headers instance
// or a plain-object wrapper) and calls `analyzeCSP(value)` after narrowing
// `value` with `&& value`. The erased value keeps the string ABI via a check.
type HeadersInput = Headers | Record<string, string | undefined>;
function normalizeHeaders(input: HeadersInput): { get(name: string): string | null } {
  if (input instanceof Headers) {
    return input;
  }
  return {
    get(name: string): string | null {
      const lower = name.toLowerCase();
      for (const key of Object.keys(input)) {
        if (key.toLowerCase() === lower) {
          const value = input[key];
          return value === undefined ? null : value;
        }
      }
      return null;
    },
  };
}
function analyzeCSP(cspValue: string): string {
  return cspValue.split(';').map((directive) => directive.trim().split(' ')[0]).join('+');
}
function grade(input: HeadersInput): string {
  const headers = normalizeHeaders(input);
  let csp = 'none';
  for (const name of ['content-security-policy', 'x-frame-options']) {
    const value = headers.get(name);
    if (name === 'content-security-policy' && value) {
      csp = analyzeCSP(value);
    }
  }
  return csp;
}
console.log(grade({ 'Content-Security-Policy': "default-src 'self'; img-src *" }));
console.log(grade({ 'content-security-policy': 'script-src none' }), grade({}));
