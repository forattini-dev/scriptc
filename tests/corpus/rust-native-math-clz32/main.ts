// Math.clz32 (long.js's ctz32): leading zero bits of ToUint32(value).
const values = [0, 1, 2, 0x80000000, 0xffffffff, -1, 3.9, 2 ** 32, 2 ** 32 + 1, -0, NaN, Infinity, -Infinity, 1e20, 0.5];
console.log(values.map((value) => Math.clz32(value)).join(','));
function ctz32(value: number): number {
  const c = Math.clz32(value & -value);
  return value ? 31 - c : c;
}
console.log([0, 1, 8, 12, 1 << 31, 6].map(ctz32).join(','));
const clz: (x: number) => number = Math.clz32;
console.log(clz(255), typeof Math.clz32);
