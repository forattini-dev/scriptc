// raffel's SSE transport stop(): `server.close((err) => (err ? reject(err) :
// resolve()))`. The arrow's value is the void result of reject/resolve.
import http from 'node:http'

function closeLike(fail: boolean, callback: (err?: Error) => void): void {
  setTimeout(() => callback(fail ? new Error('close failed') : undefined), 1)
}

async function stop(fail: boolean): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    closeLike(fail, (err) => (err ? reject(err) : resolve()))
  })
  return 'stopped'
}

async function main(): Promise<void> {
  console.log(await stop(false))
  try {
    await stop(true)
  } catch (error) {
    console.log('rejected', (error as Error).message)
  }
  const server = http.createServer((_req, res) => res.end('ok'))
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()))
  })
  console.log('server closed')
}
void main()
