'use strict';
// cross-spawn: `cp.spawn(parsed.command, parsed.args, parsed.options)` with
// options assembled at run time.
const cp = require('child_process');
function parse(command, args, options) {
  return { command, args: args || [], options: Object.assign({}, options) };
}
function spawn(command, args, options) {
  const parsed = parse(command, args, options);
  return cp.spawn(parsed.command, parsed.args, parsed.options);
}
const windows = process.platform === 'win32';
const child = spawn(windows ? 'cmd.exe' : 'sh', windows ? ['/d', '/s', '/c', 'exit 3'] : ['-c', 'exit 3'], {
  stdio: 'ignore',
  env: Object.assign({}, process.env, { SCRIPTC_SPAWN_FLAG: 'set' }),
  windowsHide: true,
});
child.on('close', (code) => console.log('closed', code));
