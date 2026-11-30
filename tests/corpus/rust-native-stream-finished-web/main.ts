// undici's fetchFinale waits for a response body (a WHATWG byte stream) with
// stream.finished, without locking it.
import { finished } from 'node:stream'

async function main (): Promise<void> {
  const done = new ReadableStream<Uint8Array>({
    type: "bytes",
    start (controller) {
      controller.enqueue(new Uint8Array([1, 2, 3]))
      controller.close()
    }
  })
  const cleanup = finished(done as unknown as NodeJS.ReadableStream, (err) => {
    console.log('closed', err)
  })
  console.log('cleanup', typeof cleanup, done.locked)
  const reader = done.getReader()
  const first = await reader.read()
  console.log('read', first.value?.length, (await reader.read()).done)

  const broken = new ReadableStream<Uint8Array>({
    type: "bytes",
    start (controller) { controller.error(new Error('broken body')) }
  })
  finished(broken as unknown as NodeJS.ReadableStream, (err) => console.log('errored', err?.message))

  const cancelled = new ReadableStream<Uint8Array>({ type: "bytes", start () {} })
  finished(cancelled as unknown as NodeJS.ReadableStream, (err) => console.log('cancelled', err))
  await cancelled.getReader().cancel('stop')

  // The callback runs on the nextTick queue, after pending microtasks.
  const timed = new ReadableStream<Uint8Array>({ type: "bytes", start (controller) { controller.close() } })
  finished(timed as unknown as NodeJS.ReadableStream, () => console.log('timed finished'))
  queueMicrotask(() => console.log('microtask'))
  process.nextTick(() => console.log('tick'))
  setImmediate(() => console.log('immediate'))

  const optioned = new ReadableStream<Uint8Array>({ type: "bytes", start (controller) { controller.close() } })
  finished(optioned as unknown as NodeJS.ReadableStream, { readable: false }, (err) => console.log('options finished', err))
  try {
    finished(optioned as unknown as NodeJS.ReadableStream, 7 as unknown as {}, () => {})
  } catch (error) {
    console.log((error as NodeJS.ErrnoException).code)
  }
  try {
    finished(timed as unknown as NodeJS.ReadableStream, 'nope' as unknown as () => void)
  } catch (error) {
    console.log((error as NodeJS.ErrnoException).code, (error as Error).message)
  }
}
void main()
