'use strict';
// `out += chunk` with stream chunks: a Buffer converts to its UTF-8 text,
// a plain Uint8Array to its comma-joined elements.
const cp = require('child_process');
const windows = process.platform === 'win32';
const child = cp.spawn(windows ? 'cmd.exe' : 'sh', windows ? ['/d', '/s', '/c', 'echo ação'] : ['-c', 'echo ação'], { stdio: ['ignore', 'pipe', 'inherit'] });
let out = '';
child.stdout.on('data', (chunk) => { out += chunk; });
child.on('close', () => {
  console.log(JSON.stringify(out.trim().length > 0), typeof out);
  const values = [Buffer.from('hé'), new Uint8Array([1, 2]), Buffer.alloc(0)];
  for (const value of values) console.log(JSON.stringify('[' + value + ']'), `${value}`.length);
});
