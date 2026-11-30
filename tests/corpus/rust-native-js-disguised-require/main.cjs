'use strict';
// protobufjs's util.inquire probes optional modules through a disguised
// require: builtins and resolvable modules load, missing ones yield null.
var util = { inquire: require('./inquire.cjs') };
var Buffer = util.inquire('buffer').Buffer;
console.log(typeof Buffer, Buffer.from('hi').toString('hex'));
var fs = util.inquire('fs');
console.log(typeof fs.readFileSync, fs.existsSync('definitely-missing-file.txt'));
console.log(util.inquire('long-not-installed-here'));
var helper = util.inquire('./helper.cjs');
console.log(helper.greet('protobuf'));
