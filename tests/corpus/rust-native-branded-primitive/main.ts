// raffel's context extensions: `ExtensionKey<T> = symbol & { __type?: T }` is
// a phantom brand over a symbol. Branded keys index a Map and keep symbol
// identity, description and typeof.
type ExtensionKey<T> = symbol & { __type?: T };
type UserId = string & { readonly __brand?: 'UserId' };

function createExtensionKey<T>(description: string): ExtensionKey<T> {
  return Symbol(description) as ExtensionKey<T>;
}

const extensions = new Map<symbol, unknown>();
function withExtension<T>(key: ExtensionKey<T>, value: T): void {
  extensions.set(key, value);
}
function getExtension<T>(key: ExtensionKey<T>): T | undefined {
  return extensions.get(key) as T | undefined;
}

const requestId = createExtensionKey<string>('requestId');
const attempts = createExtensionKey<number>('attempts');
withExtension(requestId, 'req-1');
withExtension(attempts, 3);
console.log(getExtension(requestId), getExtension(attempts));
console.log(typeof requestId, requestId.description, requestId.toString());
console.log(requestId === attempts, getExtension(createExtensionKey<string>('requestId')));

const user = 'u-42' as UserId;
const greet = (id: UserId): string => `hello ${id} (${id.length})`;
console.log(greet(user), user.toUpperCase());
