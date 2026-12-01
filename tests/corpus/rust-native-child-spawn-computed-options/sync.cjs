'use strict';
// cross-spawn's spawnSync: `cp.spawnSync(parsed.command, parsed.args, parsed.options)`
// with options built at run time; stdout follows the run-time encoding.
const cp = require('child_process');
function spawnSync(command, args, options) {
  const parsed = { command, args: args || [], options: Object.assign({}, options) };
  return cp.spawnSync(parsed.command, parsed.args, parsed.options);
}
const windows = process.platform === 'win32';
const shell = windows ? 'cmd.exe' : 'sh';
const echo = windows ? ['/d', '/s', '/c', 'echo hi'] : ['-c', 'echo hi'];
const text = spawnSync(shell, echo, { encoding: 'utf8', windowsHide: true });
console.log('text', text.status, JSON.stringify(text.stdout.trim()), typeof text.stdout);
const bytes = spawnSync(shell, echo, { windowsHide: true });
console.log('bytes', bytes.status, Buffer.isBuffer(bytes.stdout), bytes.stdout.toString().trim());
const failed = spawnSync(shell, windows ? ['/d', '/s', '/c', 'exit 4'] : ['-c', 'exit 4'], { stdio: 'ignore' });
console.log('failed', failed.status);
