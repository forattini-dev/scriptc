// Effect's Hash tests `self instanceof DataView` on unknown values.
function kind(self: unknown): string {
  if (self instanceof DataView) return "view:" + self.byteLength;
  if (self instanceof ArrayBuffer) return "buffer:" + self.byteLength;
  return typeof self;
}
const buffer = new ArrayBuffer(8);
const bytes = new Uint8Array(8);
const view = new DataView(bytes.buffer, 2, 4);
console.log(kind(view), kind(buffer), kind({ byteLength: 4 }), kind(new Uint8Array(3)), kind(null));
const typed: DataView = view;
console.log(typed instanceof DataView, ([] as unknown[]) instanceof DataView);
