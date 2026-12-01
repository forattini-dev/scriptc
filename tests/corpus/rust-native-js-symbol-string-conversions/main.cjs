'use strict';
// Explicit symbol conversions succeed (String(), toString, description);
// implicit ones (+, template) throw TypeError.
const sym = Symbol('pino.level');
const values = [sym, Symbol(), Symbol.for('shared'), 'text', 1];
for (const value of values) {
  console.log(String(value), typeof value === 'symbol' ? value.toString() : '-', typeof value === 'symbol' ? String(value.description) : '-');
}
const keys = Reflect.ownKeys({ a: 1, [sym]: 2 });
console.log(keys.map(String).join(','));
for (const attempt of [() => '' + sym, () => `${sym}`]) {
  try {
    attempt();
  } catch (error) {
    console.log(error.constructor.name, error.message);
  }
}
