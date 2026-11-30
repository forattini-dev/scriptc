// Covariant override results (Recker's parser: `HTMLElement.clone()` and
// `TextNode.clone()` narrow `Node.clone()`), called directly and via the base.
class Node {
  label: string;
  constructor(label: string) {
    this.label = label;
  }
  clone(): Node {
    return new Node(this.label);
  }
  describe(): string {
    return `node:${this.label}`;
  }
}
class TextNode extends Node {
  clone(): TextNode {
    return new TextNode(`${this.label}'`);
  }
  describe(): string {
    return `text:${this.label}`;
  }
}
class ElementNode extends Node {
  children: Node[] = [];
  clone(): ElementNode {
    const copy = new ElementNode(this.label);
    copy.children = this.children.map((child) => child.clone());
    return copy;
  }
}
const root = new ElementNode('div');
root.children.push(new TextNode('hi'), new Node('raw'));
const copy = root.clone();
console.log(copy.label, copy.children.length, copy instanceof ElementNode);
const nodes: Node[] = [root, new TextNode('t'), new Node('n')];
console.log(nodes.map((node) => node.clone().describe()).join(' '));
const text: TextNode = new TextNode('x').clone();
console.log(text.describe(), copy.children.map((child) => child.describe()).join(','));
