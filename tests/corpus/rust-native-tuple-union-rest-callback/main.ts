// Recker's undici timing connector types its callback as
// `(...args: [null, net.Socket | tls.TLSSocket] | [Error, null]) => void`
// and returns the connector from an unannotated builder.
class Connection {
  host: string;
  constructor(host: string) {
    this.host = host;
  }
}
type CallbackArgs = [null, Connection] | [Error, null];
type ConnectorCallback = (...args: CallbackArgs) => void;

export function buildConnector(options: { fail?: boolean } = {}) {
  const prefix = options.fail ? 'bad' : 'ok';
  return function connect(opts: { hostname: string }, callback: ConnectorCallback): void {
    if (options.fail) {
      callback(new Error(`${prefix}:${opts.hostname}`), null);
      return;
    }
    callback(null, new Connection(`${prefix}:${opts.hostname}`));
  };
}
const report: ConnectorCallback = (error, connection) => {
  console.log(error === null ? 'connected' : `failed ${error.message}`, connection === null ? null : connection.host);
};
buildConnector()({ hostname: 'example.com' }, report);
buildConnector({ fail: true })({ hostname: 'down.test' }, report);
buildConnector()({ hostname: 'count.test' }, function (this: unknown, ...args: CallbackArgs) {
  console.log('args', args.length, args[0] === null, args[1] instanceof Connection);
});
