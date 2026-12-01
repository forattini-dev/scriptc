// Recker's TLS inspector calls `tls.connect(port, host, { ...options, servername: host }, cb)`.
// Node normalizes the positional form into options with that port and host.
// Port 1 on loopback refuses the TCP connection before any handshake, so the
// error event is deterministic. Unported options throw JSR1031 natively
// (`node main.ts alpn`).
import { connect } from 'node:tls';

const options = { rejectUnauthorized: true };
const socket = connect(1, '127.0.0.1', { ...options, servername: 'example.test' }, () => {
  console.log('secure');
});
socket.on('error', (error: Error) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const errno: any = error;
  console.log('error', errno.code, error.message, error instanceof Error);
  if (process.argv[2] === 'alpn') {
    try {
      const other = connect(1, '127.0.0.1', { ALPNProtocols: ['h2'] });
      other.on('error', () => {});
      console.log('alpn created');
    } catch (failure) {
      console.log('alpn', (failure as { code?: string }).code, (failure as Error).message);
    }
  }
});
