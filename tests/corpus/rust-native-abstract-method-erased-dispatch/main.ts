// Recker's scrape parser declares `abstract toString(): string` and
// `abstract clone(): Node` on its Node base class. When instances reach
// erased receivers, dispatch goes to the concrete overrides; the abstract
// members have no implementation of their own.
abstract class ParsedNode {
  abstract kind: string;
  abstract toString(): string;
  abstract clone(): ParsedNode;
  describe(): string {
    return `${this.kind}:${this.toString()}`;
  }
}
class TextNode extends ParsedNode {
  kind = 'text';
  text: string;
  constructor(text: string) {
    super();
    this.text = text;
  }
  toString(): string {
    return this.text;
  }
  clone(): ParsedNode {
    return new TextNode(this.text);
  }
}
class ElementNode extends ParsedNode {
  kind = 'element';
  tag: string;
  children: ParsedNode[];
  constructor(tag: string, children: ParsedNode[]) {
    super();
    this.tag = tag;
    this.children = children;
  }
  toString(): string {
    return `<${this.tag}>${this.children.map((child) => child.toString()).join('')}</${this.tag}>`;
  }
  clone(): ParsedNode {
    return new ElementNode(this.tag, this.children.map((child) => child.clone()));
  }
}
const tree: ParsedNode = new ElementNode('p', [new TextNode('hi '), new ElementNode('b', [new TextNode('there')])]);
const copy = tree.clone();
console.log(tree.toString(), tree.describe(), copy !== tree, copy.toString() === tree.toString());
const erased: unknown[] = [tree, new TextNode('plain')];
for (const item of erased) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loose = item as any;
  console.log(loose.toString(), String(item), `${item}`, String(loose.clone()));
}
console.log(erased.join(' | '));

// ToPrimitive (string hint) on erased instances without the scrape shape.
class Plain {
  value = 1;
}
class Valued {
  valueOf(): number {
    return 42;
  }
}
class Broken {
  toString(): unknown {
    return {};
  }
}
const samples: unknown[] = [new Plain(), new Valued(), new TextNode('t')];
console.log(samples.map((sample) => String(sample)).join(' '), `${samples[2]}`);
try {
  console.log(String(new Broken() as unknown));
} catch (error) {
  console.log((error as Error).name, (error as Error).message);
}
