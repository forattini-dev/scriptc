'use strict';
// asn1's errors.newInvalidAsn1Error builds a plain Error in a program that
// also loads branded Error subclasses; both erase to dynamic values.
const { UndiciError, kUndiciError } = require('./errors.cjs');
const asn1 = {
  newInvalidAsn1Error: function (msg) {
    var e = new Error();
    e.name = 'InvalidAsn1Error';
    e.message = msg || '';
    return e;
  },
};
const plain = asn1.newInvalidAsn1Error('Expected 0x02: got 0x30');
const branded = new UndiciError('socket closed');
console.log(plain.name, plain.message, plain instanceof Error);
console.log(branded.name, branded.code, branded instanceof Error, branded[kUndiciError]);
console.log(String(asn1.newInvalidAsn1Error()), plain[kUndiciError]);
