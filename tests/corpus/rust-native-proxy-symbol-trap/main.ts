// A Proxy get trap typed through ProxyHandler<Record<PropertyKey, unknown>>
// receives symbol keys and reads them from another dictionary.
type Dictionary = Record<PropertyKey, unknown>;
const tag = Symbol('tag');
const make = (prefix: string): Dictionary => ({
  level: `${prefix}-info`,
  [tag]: prefix,
});
const current = make('a');
console.log('m1', current[tag]);
const handler: ProxyHandler<Dictionary> = {
  get(_target, prop) {
    const value = (current as unknown as Dictionary)[prop];
    console.log('trap', typeof prop, typeof value);
    return value;
  },
};
const logger: Dictionary = new Proxy(Object.create(null) as Dictionary, handler);
console.log('m2', logger.level);
console.log('m3', logger[tag]);
