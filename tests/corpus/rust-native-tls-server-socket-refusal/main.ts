// raffel's testing mock-proxy-server intercepts CONNECT tunnels with
// `createSecureContext({ key, cert })` and `new TLSSocket(socket, { isServer: true, secureContext })`.
// Server-side TLS is not ported natively: those calls throw JSR1031 when they
// run (`node main.ts intercept`); loading the module and client paths work.
import { TLSSocket, connect as tlsConnect, createSecureContext } from 'node:tls';
import { connect as netConnect } from 'node:net';

function intercept(key: string, cert: string): string {
  let secureCtx;
  try {
    secureCtx = createSecureContext({ key, cert });
  } catch (error) {
    return `context ${(error as { code?: string }).code} ${(error as Error).message}`;
  }
  const socket = netConnect({ host: '127.0.0.1', port: 1 });
  const wrapped = new TLSSocket(socket, { isServer: true, secureContext: secureCtx });
  return typeof wrapped.on;
}
console.log('loaded', typeof tlsConnect, typeof TLSSocket);
function wrap(): string {
  const socket = netConnect({ host: '127.0.0.1', port: 1 });
  socket.on('error', () => {});
  try {
    return typeof new TLSSocket(socket, { isServer: true }).on;
  } catch (error) {
    socket.destroy();
    return `socket ${(error as { code?: string }).code} ${(error as Error).message}`;
  }
}
if (process.argv[2] === 'intercept') {
  console.log(intercept('KEY', 'CERT'));
}
// Recker's timing connector upgrades its own TCP socket:
// `tls.connect({ socket, servername, session, ALPNProtocols, rejectUnauthorized })`.
function upgrade(): string {
  const tcpSocket = netConnect({ host: '127.0.0.1', port: 1 });
  tcpSocket.on('error', () => {});
  try {
    const secure = tlsConnect({
      socket: tcpSocket,
      servername: 'example.test',
      session: undefined,
      ALPNProtocols: ['http/1.1'],
      rejectUnauthorized: true,
    });
    return typeof secure.on;
  } catch (error) {
    tcpSocket.destroy();
    return `upgrade ${(error as { code?: string }).code} ${(error as Error).message}`;
  }
}
if (process.argv[2] === 'socket') {
  console.log(wrap());
}
if (process.argv[2] === 'upgrade') {
  console.log(upgrade());
}
