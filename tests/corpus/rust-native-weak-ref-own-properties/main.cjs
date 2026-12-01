'use strict';
// on-exit-leak-free: `const ref = new WeakRef(obj); ref.fn = fn` keeps a
// callback beside the referent; `ref.target` is an ordinary property too.
const obj = { name: 'stream' };
const ref = new WeakRef(obj);
ref.fn = (o) => 'flushed ' + o.name;
ref.target = 'own';
const refs = [ref];
for (const r of refs) {
  const o = r.deref();
  console.log(o === obj, r.fn(o), r.target, typeof r.missing);
}
