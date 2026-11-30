// `typeof instance.method` on native classes: a declared prototype method is
// always "function"; the receiver expression is still evaluated once.
class Node {
  parentNode: Element | null = null;
  remove(): string {
    if (this.parentNode) {
      if (typeof this.parentNode.invalidate === 'function') {
        this.parentNode.invalidate();
      }
      return `removed from ${this.parentNode.tag}`;
    }
    return 'detached';
  }
}
class Element extends Node {
  tag: string;
  invalidations = 0;
  constructor(tag: string) {
    super();
    this.tag = tag;
  }
  invalidate(): void {
    this.invalidations += 1;
  }
}
class Section extends Element {}

const root = new Section('section');
const child = new Node();
console.log(child.remove());
child.parentNode = root;
console.log(child.remove(), root.invalidations);
let reads = 0;
const pick = (): Element => {
  reads += 1;
  return root;
};
console.log(typeof pick().invalidate, reads, typeof root.remove, typeof (root as Node).remove);
