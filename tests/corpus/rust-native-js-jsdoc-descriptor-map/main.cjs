'use strict';
// protobufjs's type.js: a descriptor map for Object.defineProperties whose
// properties carry the JSDoc type of the accessor they define.
function Type(fields) {
  this.fields = fields;
  this._fieldsArray = null;
}
Object.defineProperties(Type.prototype, {
  /**
   * Fields of this message as an array for iteration.
   * @name Type#fieldsArray
   * @type {string[]}
   * @readonly
   */
  fieldsArray: {
    get: function () {
      return this._fieldsArray || (this._fieldsArray = Object.keys(this.fields));
    },
  },
  /**
   * @name Type#size
   * @type {number}
   */
  size: {
    get: function () {
      return Object.keys(this.fields).length;
    },
  },
});
var message = new Type({ id: 1, name: 2 });
console.log(message.fieldsArray.join(','), message.size, message.fieldsArray === message.fieldsArray);
