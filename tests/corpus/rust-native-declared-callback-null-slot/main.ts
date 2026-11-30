// A JavaScript implementation paired with its declaration (undici's
// buildConnector): the published callback type is non-nullable, while the
// implementation stores null in that parameter slot.
import buildConnector from 'fake-connector';

const connect = buildConnector({ prefix: 'tcp' });
console.log('pending', connect({ hostname: 'a.test' }, (error, socket) => {
  console.log(error === null ? `connected ${socket?.host}` : `error ${error.message}`);
}));
connect({ hostname: 'b.test' }, (...args) => {
  console.log('args', args.length, args[0] === null);
});
