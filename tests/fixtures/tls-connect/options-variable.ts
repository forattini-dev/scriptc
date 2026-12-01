// tls.connect with an options variable (spread, timeout, no servername), the
// shape used by recker's implicit-TLS FTP client.
import { connect as tlsConnect, type ConnectionOptions } from 'node:tls';
const port = Number(process.env.JS_RUST_TLS_PORT);
const extra: ConnectionOptions = { servername: 'localhost' };
const options: ConnectionOptions = {
  host: '127.0.0.1',
  port,
  timeout: 350,
  rejectUnauthorized: false,
  ...extra,
};
let received = '';
const socket = tlsConnect(options, () => {
  console.log('secure', socket.encrypted);
  socket.write('timer');
});
socket.on('data', (chunk: Buffer) => { received += chunk.toString(); });
socket.on('timeout', () => { console.log('timeout', received); socket.destroy(); });
socket.on('error', (error: NodeJS.ErrnoException) => console.log('error', error.code));
socket.on('close', () => {
  console.log('first closed');
  const plain: ConnectionOptions = { host: '127.0.0.1', port, rejectUnauthorized: false };
  const second = tlsConnect(plain, () => second.write('ping'));
  second.on('data', (chunk: Buffer) => { console.log('second', chunk.toString()); second.end(); });
  second.on('close', () => console.log('second closed'));
  second.on('error', (error: NodeJS.ErrnoException) => console.log('error', error.code));
});
