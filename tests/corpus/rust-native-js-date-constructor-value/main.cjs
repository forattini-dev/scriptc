'use strict';
// js-yaml's timestamp type: `instanceOf: Date` stores the Date constructor in
// a type definition, and the dumper tests `object instanceof type.instanceOf`.
function Type(tag, options) {
  this.tag = tag;
  this.instanceOf = options.instanceOf || null;
}
const timestamp = new Type('tag:yaml.org,2002:timestamp', { instanceOf: Date });
const plain = new Type('tag:yaml.org,2002:str', {});
function detect(object) {
  for (const type of [plain, timestamp]) {
    if (type.instanceOf && typeof object === 'object' && object instanceof type.instanceOf) {
      return type.tag;
    }
  }
  return 'none';
}
console.log(detect(new Date(0)), detect('text'), detect({}), detect(null));
console.log(typeof timestamp.instanceOf, timestamp.instanceOf === Date, plain.instanceOf);
const when = new Date(Date.UTC(2001, 11, 14, 21, 59, 43, 100));
console.log(when instanceof timestamp.instanceOf, when.toISOString());
