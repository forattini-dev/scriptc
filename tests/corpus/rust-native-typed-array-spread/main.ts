// Recker's telnet client answers a TTYPE request with
// `Buffer.from([0, ...Buffer.from(terminalType)])`: spreading a typed array
// iterates its elements as numbers.
const terminalType = 'xterm-256color';
const reply = Buffer.from([0, ...Buffer.from(terminalType)]);
console.log(reply.length, reply[0], reply.subarray(1).toString());

const bytes = new Uint8Array([255, 1, 2]);
const words = new Uint16Array([65535, 2]);
const floats = new Float32Array([1.5, -0.25]);
const view = Buffer.from('abcdef').subarray(2, 4);
const merged: number[] = [...bytes, ...words, ...floats, ...view, ...Buffer.alloc(0)];
console.log(JSON.stringify(merged), merged.length);
console.log(Math.max(...[...bytes]), [...Buffer.from('hi')].map((code) => code + 1).join('-'));
