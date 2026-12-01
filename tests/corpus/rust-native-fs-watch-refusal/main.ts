// raffel's mock-server `--watch`: `fs.watch(file, listener)` is not ported;
// the call throws JSR1031 when it runs. A program that never watches runs.
import fs from 'node:fs'

let reloading = false
function startWatching(file: string): void {
  const watcher = fs.watch(file, async () => {
    if (reloading) return
    reloading = true
    console.log('changed')
    reloading = false
  })
  process.once('SIGINT', () => {
    watcher.close()
  })
}

console.log('start')
if (process.argv[2] === 'watch') {
  try {
    startWatching(process.argv[1])
  } catch (error) {
    console.log('watch', (error as { code?: string }).code)
  }
}
