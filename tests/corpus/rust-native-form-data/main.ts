// WHATWG FormData (Recker's createFormData / isFileUpload): a live ordered
// entry list of USVStrings and Files, with Node's undici error messages.
const form = new FormData();
const attempt = (run: () => unknown): void => {
  try {
    console.log(run());
  } catch (error) {
    console.log((error as Error).name, (error as Error).message);
  }
};
const loose = form as any;
attempt(() => loose.append('a'));
attempt(() => loose.append('a', 'x', 'f.txt'));
attempt(() => loose.get());
attempt(() => loose.forEach(1));
console.log(form instanceof FormData, ({}) instanceof FormData, typeof form.append);

form.append('n', '1');
loose.append(2, true);
form.append('b', new Blob(['hi'], { type: 'Text/Plain' }));
form.append('f', new File(['yo'], 'y.txt', { type: 'text/x', lastModified: 5 }));
form.append('g', new File(['yo'], 'y.txt', { lastModified: 5 }), 'renamed.bin');
const b = form.get('b') as File;
console.log(b instanceof File, b instanceof Blob, b.name, b.type, b.size, typeof b.lastModified);
const f = form.get('f') as File;
console.log(f.name, f.lastModified, f.type);
const g = form.get('g') as File;
console.log(g.name, g.lastModified, JSON.stringify(g.type));
console.log(String(form.get('2')), form.getAll('n').join('|'), form.has('zz'), form.get('zz') === null);

const keys = form.keys();
console.log(JSON.stringify(keys.next()), String(form), keys[Symbol.iterator]() === keys);
form.set('n', 'one');
form.append('n', 'two');
form.set('n', 'three');
console.log([...form.keys()].join(','), form.getAll('n').join('|'));
form.delete('b');
console.log(
  [...form.entries()].map(([key, value]) => `${key}=${typeof value === 'string' ? value : value.name}`).join('&'),
);

const live = form.values();
form.delete('2');
console.log(live.next().value);
const seen: unknown[] = [];
form.forEach(function (this: { tag: string }, value, key, self) {
  seen.push(key, self === form, this.tag, typeof value);
  if (key === 'f') form.append('late', 'L');
}, { tag: 't' });
console.log(seen.join(','));
const drained = form.keys();
while (!drained.next().done) {
  // exhaust the live iterator
}
form.append('after', 'A');
console.log(JSON.stringify(drained.next()));

let uploads = 0;
for (const value of form.values()) {
  if (value instanceof Blob) uploads += 1;
}
for (const [key, value] of form) {
  if (typeof value === 'string') uploads += key.length;
}
console.log(uploads, Object.keys(form).length, JSON.stringify(form));
