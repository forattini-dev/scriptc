// raffel's component logger: `new Proxy(Object.create(null) as pino.Logger,
// { get })` whose trap reads the live target through
// `Record<PropertyKey, unknown>` and binds functions once per key.
interface Logger {
  level: string;
  info(message: string): void;
}
type Dictionary = Record<PropertyKey, unknown>;
const tag = Symbol('tag');
const make = (prefix: string): Dictionary => ({
  level: `${prefix}-info`,
  info(this: Logger, message: string) {
    console.log(`${prefix}:${this.level}:${message}`);
  },
  [tag]: prefix,
});
let current = make('a');
const bound = new Map<PropertyKey, unknown>();
const handler: ProxyHandler<Dictionary> = {
  get(_target, prop) {
    const target = current;
    const value = (target as unknown as Dictionary)[prop];
    if (typeof value !== 'function') return value;
    let cached = bound.get(prop);
    if (cached === undefined) {
      cached = (value as (...args: unknown[]) => unknown).bind(target);
      bound.set(prop, cached);
    }
    return cached;
  },
};
const logger: Dictionary = new Proxy(Object.create(null) as Dictionary, handler);
const info = (message: string) => (logger.info as (message: string) => void)(message);
info('first');
console.log(logger.level, logger[tag]);
current = make('b');
bound.clear();
info('second');
console.log(logger.level, logger[tag]);

// An assertion is no runtime check: an empty object asserted to an interface
// still reaches dynamic slots unchanged.
const describe = (value: unknown) => `${typeof value}:${Object.keys(value as object).length}`;
console.log(describe(Object.create(null) as Logger));
const empty = new Proxy(Object.create(null) as Logger, {}) as unknown;
console.log(describe(empty));
