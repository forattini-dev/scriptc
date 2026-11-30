// net.connect(options, connectListener) (grpc-js's transport): the listener
// runs once the TCP connection is established, after connect() returns.
import { connect } from 'node:net';
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  response.end('pong');
});
server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 0;
  const order: string[] = [];
  let received = '';
  const socket = connect({ host: '127.0.0.1', port }, () => {
    order.push('connected');
    socket.write('GET / HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
  });
  order.push('returned');
  socket.on('data', (chunk) => {
    received += chunk.toString();
  });
  socket.on('close', () => {
    order.push(received.split('\r\n')[0], received.endsWith('pong') ? 'body' : 'no-body');
    console.log(order.join(' > '));
    server.close();
  });
});
