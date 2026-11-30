import * as counter from './counter.mjs';
const holder = { counter: counter };
holder.counter.bump();
console.log(holder.counter.count);
