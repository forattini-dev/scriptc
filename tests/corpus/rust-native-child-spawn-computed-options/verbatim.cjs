'use strict';
// cross-spawn's Windows `.cmd` shim path: `windowsVerbatimArguments: true`
// hands cmd.exe its command line unquoted. Other platforms ignore the option.
const cp = require('child_process');
function spawn(command, args, options) {
  const parsed = { command, args, options: Object.assign({}, options) };
  return cp.spawn(parsed.command, parsed.args, parsed.options);
}
function collect(child, label, then) {
  let out = '';
  child.stdout.on('data', (chunk) => { out += chunk.toString(); });
  child.on('close', (code) => {
    console.log(label, code, JSON.stringify(out.split('\r\n').join('\n').trim()));
    then();
  });
}
const windows = process.platform === 'win32';
collect(spawn(
  windows ? 'cmd.exe' : 'sh',
  windows ? ['/d', '/s', '/c', '"echo "quoted" arg&& echo second"'] : ['-c', 'echo "quoted" arg && echo second'],
  { stdio: ['ignore', 'pipe', 'inherit'], windowsVerbatimArguments: true, windowsHide: true },
), 'verbatim', () => {
  collect(spawn('echo "in shell"', [], { shell: true, stdio: ['ignore', 'pipe', 'inherit'] }), 'shell', () => {});
});
