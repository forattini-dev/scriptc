'use strict';
// FinalizationRegistry whose callbacks never run: registrations stay live,
// so unregister reports live tokens, and argument checks match V8's.
const registry = new FinalizationRegistry(() => {
  console.log('finalized');
});
const attempt = (run) => {
  try {
    console.log(run());
  } catch (error) {
    console.log(error.name, error.message);
  }
};
const a = {};
const b = {};
const token = {};
attempt(() => registry.register(a, a));
attempt(() => registry.register(a, 1, 'x'));
attempt(() => registry.register(a, 1, 5));
attempt(() => registry.register(1, 1));
attempt(() => registry.register(Symbol.for('g'), 1));
attempt(() => registry.unregister('x'));
attempt(() => registry.unregister());
attempt(() => registry.register(a));
attempt(() => registry.register(a, 'held', token));
attempt(() => registry.register(b, 'other', token));
attempt(() => registry.register(Symbol('local'), 'held', Symbol('s')));
attempt(() => registry.register(a, 1, Symbol.for('g')));
attempt(() => registry.unregister(token));
attempt(() => registry.unregister(token));
attempt(() => registry.unregister({}));
