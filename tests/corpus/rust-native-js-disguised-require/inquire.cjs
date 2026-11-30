"use strict";
// A copy of @protobufjs/inquire (BSD-3-Clause, protobuf.js authors): require
// hidden from bundlers behind eval.
module.exports = inquire;
function inquire(moduleName) {
    try {
        var mod = eval("quire".replace(/^/,"re"))(moduleName); // eslint-disable-line no-eval
        if (mod && (mod.length || Object.keys(mod).length))
            return mod;
    } catch (e) {} // eslint-disable-line no-empty
    return null;
}
