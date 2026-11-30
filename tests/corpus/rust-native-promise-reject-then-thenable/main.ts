// Recker's HlsPromise implements the Promise interface; its default `then`
// returns `Promise.reject(new Error('...')).then(onfulfilled, onrejected)`.
class LazyDownload implements PromiseLike<void> {
  started = false;
  then<TResult1 = void, TResult2 = never>(
    onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.reject(new Error('LazyDownload requires .download() to execute')).then(onfulfilled, onrejected);
  }
  download(): Promise<string> {
    this.started = true;
    return Promise.resolve('downloaded');
  }
}
const lazy = new LazyDownload();
lazy.then(
  () => console.log('fulfilled'),
  (error) => console.log('rejected', (error as Error).message),
);
lazy.then(undefined, (error) => `handled ${(error as Error).message.length}`).then((value) => console.log(value));
lazy.download().then((value) => console.log(value, lazy.started));
