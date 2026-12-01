'use strict';
// graphql's specifiedRules: a frozen list of rule functions taking the same
// context and returning visitors of different shapes.
function UniqueNamesRule(context) {
  const seen = new Set();
  return {
    OperationDefinition(node) {
      if (seen.has(node.name)) context.report('duplicate ' + node.name);
      seen.add(node.name);
      return false;
    },
  };
}
function CountRule(context) {
  let count = 0;
  return {
    Document: { leave() { context.report('count ' + count); } },
    OperationDefinition() { count++; },
  };
}
function NoopRule(_context) {
  return {};
}
const specifiedRules = Object.freeze([UniqueNamesRule, CountRule, NoopRule]);
const errors = [];
const context = { report: (message) => errors.push(message) };
const visitors = specifiedRules.map((rule) => rule(context));
for (const name of ['a', 'b', 'a']) {
  for (const visitor of visitors) {
    if (typeof visitor.OperationDefinition === 'function') visitor.OperationDefinition({ name });
  }
}
for (const visitor of visitors) {
  if (visitor.Document) visitor.Document.leave();
}
console.log(errors.join('; '), visitors.length, Object.isFrozen(specifiedRules));
console.log(specifiedRules.map((rule) => rule.name).join(','));
