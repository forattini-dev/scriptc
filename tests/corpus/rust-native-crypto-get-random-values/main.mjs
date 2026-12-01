// jose's generateCek: `crypto.getRandomValues(new Uint8Array(cekLength(alg) >> 3))`
// fills and returns the same view; the bytes differ run to run, so only
// shape and identity are printed.
const generateCek = (bits) => crypto.getRandomValues(new Uint8Array(bits >> 3));
const cek = generateCek(256);
const again = generateCek(256);
let nonzero = 0;
for (let i = 0; i < cek.length; i++) if (cek[i] !== 0 || again[i] !== 0) nonzero++;
console.log(cek.length, cek instanceof Uint8Array, nonzero > 0);
const view = new Uint8Array(4);
console.log(crypto.getRandomValues(view) === view, view.length);
const buffer = Buffer.alloc(8);
console.log(crypto.getRandomValues(buffer) === buffer, Buffer.isBuffer(buffer));
