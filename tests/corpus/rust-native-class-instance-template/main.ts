// ajv's codegen: `${names.self}` interpolates `Name` instances whose
// toString returns the identifier.
class Name {
  readonly str: string;
  constructor(str: string) {
    this.str = str;
  }
  toString(): string {
    return this.str;
  }
}
class Plain {
  value = 1;
}
const names = { self: new Name("self"), scope: new Name("scope") };
console.log(`${names.self}`, `function(${names.self}, ${names.scope})`, "x" + names.scope, String(names.self));
console.log(`${new Plain()}`, [names.self, names.scope].join("|"));
