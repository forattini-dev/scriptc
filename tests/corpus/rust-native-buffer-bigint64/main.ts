// Recker's HLS AES-128 decryptor builds the default IV from the media
// sequence number with `iv.writeBigUInt64BE(BigInt(mediaSequence), 8)`.
const iv = Buffer.alloc(16);
console.log(iv.writeBigUInt64BE(BigInt(1234567), 8), iv.toString('hex'));
const buf = Buffer.alloc(16);
buf.writeBigInt64LE(-2n, 0);
buf.writeBigUInt64LE(2n ** 64n - 1n, 8);
console.log(buf.toString('hex'), buf.readBigInt64LE(), buf.readBigUInt64LE(8), buf.readBigInt64BE(8), buf.readBigUInt64BE());
function attempt(label: string, run: () => unknown): void {
  try {
    console.log(label, String(run()));
  } catch (error) {
    console.log(label, (error as Error).name, (error as { code?: string }).code, (error as Error).message);
  }
}
attempt('too big', () => buf.writeBigUInt64BE(2n ** 64n));
attempt('negative', () => buf.writeBigUInt64BE(-1n));
attempt('signed', () => buf.writeBigInt64BE(2n ** 63n));
attempt('small', () => buf.writeBigUInt64BE(-5n));
attempt('offset', () => buf.writeBigUInt64BE(1n, 9));
attempt('read', () => buf.readBigUInt64BE(10));
