'use strict';
// Constructing or calling through a stored Date constructor value throws
// JSR1031 natively (Node builds a Date / returns a date string).
const holder = { instanceOf: Date };
try {
  console.log(new holder.instanceOf(0) instanceof Date);
} catch (error) {
  console.log('construct', error.code);
}
try {
  console.log(typeof holder.instanceOf());
} catch (error) {
  console.log('call', error.code);
}
