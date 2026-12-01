'use strict';
// graphql's buildClientSchema: nested JavaScript functions referenced before
// their declaration, one of which returns instances of unrelated classes.
class ScalarDef { constructor(name) { this.name = name; this.kind = 'scalar'; } }
class ObjectDef { constructor(name, fields) { this.name = name; this.fields = fields; } describe() { return this.name + '{' + this.fields.join(',') + '}'; } }
function buildClientSchema(introspection) {
  const typeMap = new Map();
  for (const type of introspection.types) typeMap.set(type.name, buildType(type));
  return { typeMap, query: getNamedType(introspection.queryType) };
  function getNamedType(ref) {
    const type = typeMap.get(ref.name);
    if (!type) throw new Error('Unknown type ' + ref.name);
    return type;
  }
  function buildType(type) {
    switch (type.kind) {
      case 'SCALAR':
        return buildScalarDef(type);
      case 'OBJECT':
        return buildObjectDef(type);
      default:
        throw new Error('Invalid kind ' + type.kind);
    }
  }
  function buildScalarDef(type) {
    return new ScalarDef(type.name);
  }
  function buildObjectDef(type, ...extra) {
    return new ObjectDef(type.name, type.fields.concat(extra));
  }
}
const schema = buildClientSchema({ queryType: { name: 'Query' }, types: [{ kind: 'SCALAR', name: 'ID' }, { kind: 'OBJECT', name: 'Query', fields: ['id', 'me'] }] });
console.log(schema.typeMap.size, schema.query.describe(), schema.typeMap.get('ID').kind);
try {
  buildClientSchema({ queryType: { name: 'Q' }, types: [{ kind: 'UNION', name: 'U' }] });
} catch (error) {
  console.log(error.message);
}
