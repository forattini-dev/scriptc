'use strict'
// WebAssembly over the native interpreter: instantiate with a JS import,
// exported i32/i64/f64 functions, memory.buffer aliasing linear memory,
// memory.grow, a funcref table, a mutable global, traps and compile errors.
const bytes = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 43, 8, 96, 1, 127, 1, 127, 96, 2, 127, 127, 1, 127, 96, 2, 126, 126, 1, 126, 96, 2, 124, 124, 1, 124, 96, 2, 127, 127, 0, 96, 0, 0, 96, 0, 1, 127, 96, 3, 127, 127, 127, 1, 127, 2, 11, 1, 3, 101, 110, 118, 3, 108, 111, 103, 0, 0, 3, 12, 11, 1, 0, 2, 3, 1, 4, 1, 5, 6, 0, 7, 4, 4, 1, 112, 0, 2, 5, 4, 1, 1, 1, 4, 6, 6, 1, 127, 1, 65, 5, 11, 7, 103, 14, 3, 97, 100, 100, 0, 1, 5, 116, 119, 105, 99, 101, 0, 2, 5, 109, 117, 108, 54, 52, 0, 3, 3, 104, 121, 112, 0, 4, 3, 115, 117, 109, 0, 5, 5, 115, 116, 111, 114, 101, 0, 6, 3, 100, 105, 118, 0, 7, 4, 98, 111, 111, 109, 0, 8, 4, 98, 117, 109, 112, 0, 9, 4, 103, 114, 111, 119, 0, 10, 8, 105, 110, 100, 105, 114, 101, 99, 116, 0, 11, 3, 109, 101, 109, 2, 0, 3, 116, 98, 108, 1, 0, 7, 99, 111, 117, 110, 116, 101, 114, 3, 0, 9, 8, 1, 0, 65, 0, 11, 2, 1, 2, 10, 139, 1, 11, 7, 0, 32, 0, 32, 1, 106, 11, 9, 0, 32, 0, 16, 0, 65, 2, 108, 11, 7, 0, 32, 0, 32, 1, 126, 11, 14, 0, 32, 0, 32, 0, 162, 32, 1, 32, 1, 162, 160, 159, 11, 43, 1, 1, 127, 2, 64, 3, 64, 32, 1, 69, 13, 1, 32, 2, 32, 0, 45, 0, 0, 106, 33, 2, 32, 0, 65, 1, 106, 33, 0, 32, 1, 65, 1, 107, 33, 1, 12, 0, 11, 11, 32, 2, 11, 9, 0, 32, 0, 32, 1, 54, 2, 0, 11, 7, 0, 32, 0, 32, 1, 109, 11, 3, 0, 0, 11, 11, 0, 35, 0, 65, 1, 106, 36, 0, 35, 0, 11, 6, 0, 32, 0, 64, 0, 11, 11, 0, 32, 1, 32, 2, 32, 0, 17, 1, 0, 11, 11, 10, 1, 0, 65, 16, 11, 4, 119, 97, 115, 109])
const calls = []
const imports = { env: { log: (value) => { calls.push(value); return value + 1 } } }

function show(label, run) {
  try {
    console.log(label, run())
  } catch (error) {
    console.log(label, error.name, error.message, error instanceof WebAssembly.RuntimeError)
  }
}

console.log(typeof WebAssembly, typeof WebAssembly.instantiate, WebAssembly.validate(bytes), WebAssembly.validate(new Uint8Array([0, 1, 2])))
WebAssembly.instantiate(bytes, imports).then(({ instance, module }) => {
  const e = instance.exports
  console.log(Object.keys(e).join(','), typeof module)
  console.log(e.add(2, 3), e.add(2147483647, 1), e.twice(20), calls.join(','), e.add.length)
  console.log(e.mul64(3n, 7n), e.mul64(9223372036854775807n, 2n), e.hyp(3, 4))
  const view = new Uint8Array(e.mem.buffer)
  let text = ''
  for (let index = 16; index < 20; index++) text += String.fromCharCode(view[index])
  console.log(e.mem.buffer.byteLength, text)
  view.set([1, 2, 3, 250], 100)
  console.log(e.sum(100, 4), e.sum(16, 4))
  e.store(200, 0x01020304)
  console.log(Array.from(view.subarray(200, 204)).join(','))
  const words = new Int32Array(e.mem.buffer)
  console.log(words[50], words.length)
  words[60] = -2
  console.log(Array.from(view.subarray(240, 244)).join(','), e.sum(240, 4))
  const doubles = new Float64Array(e.mem.buffer, 256, 2)
  doubles[1] = 1.5
  console.log(doubles.length, doubles[1], new Float64Array(e.mem.buffer, 256, 2)[1], view[271])
  const halves = new Int16Array(e.mem.buffer, 200, 2)
  console.log(halves[0], halves[1])
  console.log(e.counter.value, e.bump(), e.bump(), e.counter.value)
  e.counter.value = 41
  console.log(e.bump())
  console.log(e.grow(1), e.mem.buffer.byteLength, e.mem.grow(1), e.mem.buffer.byteLength, e.grow(10))
  console.log(e.tbl.length, e.tbl.get(0)(5, 6), e.tbl.get(1)(7), e.indirect(0, 8, 9))
  show('div', () => e.div(7, 0))
  show('overflow', () => e.div(-2147483648, -1))
  show('boom', () => e.boom())
  show('mismatch', () => e.indirect(1, 1, 2))
  show('bigint', () => e.mul64(1, 2))
  show('table', () => e.tbl.get(5))
  const sync = new WebAssembly.Instance(new WebAssembly.Module(bytes), imports)
  console.log(sync.exports.add(40, 2), sync.exports.mem === e.mem)
  return WebAssembly.instantiate(new Uint8Array([0, 97, 115, 109, 2, 0, 0, 0]))
}).catch((error) => {
  console.log('rejected', error.name, error instanceof WebAssembly.CompileError)
  return WebAssembly.instantiate(bytes, { env: {} })
}).catch((error) => {
  console.log('link', error.name)
  const custom = new WebAssembly.RuntimeError('custom')
  console.log(custom.name, custom.message, custom instanceof Error, custom instanceof WebAssembly.RuntimeError)
})
