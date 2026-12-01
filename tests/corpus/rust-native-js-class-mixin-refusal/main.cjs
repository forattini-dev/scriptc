'use strict';
// Effect's Pipeable.Mixin: a class extending a parameter. Defining the mixin
// is fine; applying it is refused natively (JSR1031) until ported.
const Mixin = (klass) => class extends klass {
  pipe() {
    return 'piped';
  }
};
class Base {
  hello() {
    return 'hello';
  }
}
console.log(typeof Mixin);
if (process.argv[2] === 'apply') {
  const Piped = Mixin(Base);
  console.log(new Piped().pipe(), new Piped().hello());
}
