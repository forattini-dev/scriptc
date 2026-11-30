// Recker's HTML parser: an abstract Node declares `rawTagName`/`rawText`;
// HTMLElement implements them as a field and a getter, TextNode as an
// initialized field, and the element's getter reads its own field.
abstract class Node {
  abstract rawTagName: string;
  abstract rawText: string;
  childNodes: Node[] = [];
}
class TextNode extends Node {
  public rawTagName = '#text';
  private value: string;
  constructor(value: string) { super(); this.value = value; }
  get rawText(): string { return this.value; }
}
class HTMLElement extends Node {
  public rawTagName: string;
  constructor(tagName: string) { super(); this.rawTagName = tagName; }
  get rawText(): string {
    if (/^br$/i.test(this.rawTagName)) return '\n';
    return this.childNodes.reduce((pre, cur) => pre + cur.rawText, '');
  }
}
const root = new HTMLElement('div');
root.childNodes.push(new TextNode('hello '), new HTMLElement('br'), new TextNode('world'));
const nodes: Node[] = [root, ...root.childNodes];
console.log(JSON.stringify(root.rawText), nodes.map((node) => node.rawTagName).join(','));
