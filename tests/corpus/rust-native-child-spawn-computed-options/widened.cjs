'use strict';
// JavaScript widens a stored options object's `stdio` to `string[]`, so no
// declared spawn overload matches; the call still yields the child process.
const cp = require('child_process');
const windows = process.platform === 'win32';
const options = { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true };
const child = cp.spawn(windows ? 'cmd.exe' : 'sh', windows ? ['/d', '/s', '/c', 'echo widened'] : ['-c', 'echo widened'], options);
let out = '';
child.stdout.on('data', (chunk) => { out += chunk; });
child.on('close', (code) => console.log(code, JSON.stringify(out.trim())));
