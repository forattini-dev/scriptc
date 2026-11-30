'use strict';
// protobufjs's Field#_inferLegacyProtoFeatures: an expando object gains
// fields by assignment, and the same function returns a bare `{}`.
function Field(rule, packed) {
  this.rule = rule;
  this.packed = packed;
}
Field.prototype.infer = function infer(edition) {
  if (edition !== 'proto2' && edition !== 'proto3') {
    return {};
  }
  var features = {};
  if (this.rule === 'required') {
    features.field_presence = 'LEGACY_REQUIRED';
  }
  if (this.packed) {
    features.repeated_field_encoding = 'PACKED';
    features.weight = 2;
  }
  return features;
};
var required = new Field('required', true).infer('proto2');
var plain = new Field('optional', false).infer('proto3');
var none = new Field('required', true).infer('2023');
console.log(JSON.stringify(required), JSON.stringify(plain), JSON.stringify(none));
console.log(required.field_presence === 'LEGACY_REQUIRED', plain.field_presence, typeof none.weight, required.weight + 1);
