// Recker's HTML parser inserts sibling nodes with
// `siblings.splice(siblings.indexOf(this), 0, ...nodes)`.
class TextNode {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}
const a = new TextNode('a');
const b = new TextNode('b');
const c = new TextNode('c');
const siblings: TextNode[] = [a, c];
const inserted = [new TextNode('x'), new TextNode('y')];
const removed = siblings.splice(siblings.indexOf(c), 0, ...inserted, b);
console.log(siblings.map((node) => node.text).join(''), removed.length);
const replaced = siblings.splice(1, 2, ...[new TextNode('z')]);
console.log(siblings.map((node) => node.text).join(''), replaced.map((node) => node.text).join(''));
const numbers = [1, 2, 3, 4];
const extra = [9, 8];
console.log(numbers.splice(-1, 1, ...extra, ...extra).join(','), numbers.join(','));
