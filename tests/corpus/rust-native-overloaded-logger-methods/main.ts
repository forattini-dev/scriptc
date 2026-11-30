// Recker's Logger interface overloads each level:
// `debug(message: string, ...args)` and `debug(obj: object, message?, ...args)`.
// The console adapter implements both with one arrow per level.
interface Logger {
  debug(message: string, ...args: unknown[]): void;
  debug(obj: object, message?: string, ...args: unknown[]): void;
  info(message: string, ...args: unknown[]): void;
  info(obj: object, message?: string, ...args: unknown[]): void;
}
const lines: string[] = [];
// A class implementer makes Logger values owning (erased) values.
class PrefixLogger implements Logger {
  debug(msgOrObj: string | object, ...args: unknown[]): void {
    lines.push(`prefix debug ${typeof msgOrObj} ${args.length}`);
  }
  info(msgOrObj: string | object, ...args: unknown[]): void {
    lines.push(`prefix info ${typeof msgOrObj} ${args.length}`);
  }
}
const memoryLogger: Logger = {
  debug: (msgOrObj: string | object, ...args: unknown[]) => {
    lines.push(typeof msgOrObj === 'object' ? `debug obj ${JSON.stringify(msgOrObj)} ${args.join(' ')}` : `debug ${msgOrObj} ${args.length}`);
  },
  info: (msgOrObj: string | object, ...args: unknown[]) => {
    lines.push(`info ${typeof msgOrObj} ${args.map(String).join(',')}`);
  },
};
function useLogger(logger: Logger): void {
  logger.debug('starting', 1, 2);
  logger.debug({ step: 'connect' }, 'connected');
  logger.info('ready');
  logger.info({ ok: true }, 'done', 'x');
}
useLogger(memoryLogger);
useLogger(new PrefixLogger());
console.log(lines.join('\n'));
