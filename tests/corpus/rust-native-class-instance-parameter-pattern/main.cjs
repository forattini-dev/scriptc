'use strict';
// graphql's isSpecifiedScalarType: callbacks destructure class instances
// (`({ name }) => ...`), reading fields and accessors.
class ScalarType {
  constructor(name, description) {
    this.name = name;
    this.description = description;
  }
  get [Symbol.toStringTag]() {
    return 'GraphQLScalarType';
  }
  get upper() {
    return this.name.toUpperCase();
  }
}
const specified = Object.freeze([new ScalarType('String', 'text'), new ScalarType('Int', null)]);
const isSpecified = (type) => specified.some(({ name }) => type.name === name);
console.log(isSpecified({ name: 'Int' }), isSpecified({ name: 'Float' }));
const described = specified.map(({ name, description = 'none', upper, missing = 'default' }) => `${name}:${description}:${upper}:${missing}`);
console.log(described.join(' '));
function describe({ name, ...rest }) {
  return name + ' ' + JSON.stringify(rest);
}
console.log(describe({ name: 'plain', kind: 'scalar' }));
