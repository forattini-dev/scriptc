export function isTag(node) {
  return node.type === 'tag';
}
export function getName(node) {
  return node.name;
}
export const equals = (a, b) => a === b;
// Compiled TypeScript enum: written only while this module evaluates.
export var DocumentPosition;
(function (DocumentPosition) {
  DocumentPosition[(DocumentPosition['DISCONNECTED'] = 1)] = 'DISCONNECTED';
  DocumentPosition[(DocumentPosition['PRECEDING'] = 2)] = 'PRECEDING';
})(DocumentPosition || (DocumentPosition = {}));
