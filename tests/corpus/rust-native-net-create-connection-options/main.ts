// Recker's MCP tcping tool times TCP connects with
// `createConnection({ host, port, timeout })`. The idle timeout emits
// 'timeout' (it does not close the socket). Unported options throw JSR1031
// natively (`node main.ts nodelay`).
import { createConnection } from 'node:net';
import { createServer } from 'node:http';

const server = createServer(() => {});
server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 0;
  const events: string[] = [];
  const socket = createConnection({ host: '127.0.0.1', port, timeout: 50 });
  socket.on('connect', () => events.push('connect'));
  socket.on('timeout', () => {
    events.push('timeout');
    socket.destroy();
  });
  socket.on('close', () => {
    events.push('close');
    console.log(events.join(' > '));
    if (process.argv[2] === 'nodelay') {
      try {
        const other = createConnection({ host: '127.0.0.1', port, noDelay: true });
        other.destroy();
        console.log('nodelay created');
      } catch (error) {
        console.log('nodelay', (error as { code?: string }).code, (error as Error).message);
      }
    }
    server.close();
  });
});
