'use strict';
// protobufjs's OneOf decorator: Object.defineProperty with computed get/set
// functions built by util.oneOfGetter / util.oneOfSetter.
var util = {
  oneOfGetter: function oneOfGetter(fieldNames) {
    var fieldMap = {};
    for (var i = 0; i < fieldNames.length; ++i) fieldMap[fieldNames[i]] = 1;
    return function () {
      for (var keys = Object.keys(this), j = keys.length - 1; j > -1; --j)
        if (fieldMap[keys[j]] === 1 && this[keys[j]] !== undefined && this[keys[j]] !== null) return keys[j];
      return undefined;
    };
  },
  oneOfSetter: function oneOfSetter(fieldNames) {
    return function (name) {
      for (var i = 0; i < fieldNames.length; ++i) if (fieldNames[i] !== name) delete this[fieldNames[i]];
    };
  },
};
function Message() {}
Object.defineProperty(Message.prototype, 'kind', {
  get: util.oneOfGetter(['text', 'number']),
  set: util.oneOfSetter(['text', 'number']),
});
var message = new Message();
message.number = 7;
console.log(message.kind);
message.text = 'hi';
message.kind = 'text';
console.log(message.kind, message.number, JSON.stringify(message));
