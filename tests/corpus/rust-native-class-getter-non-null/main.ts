// `parse(text).firstChild!` (Recker's HTMLElement.clone): a non-null
// assertion on a getter or optional field read keeps the present instance.
class Node {
  readonly label: string;
  constructor(label: string) {
    this.label = label;
  }
}
class Container {
  childNodes: Node[] = [];
  last?: Node;
  get firstChild(): Node | undefined {
    return this.childNodes[0];
  }
}
function parse(text: string): Container {
  const container = new Container();
  for (const part of text.split(',')) {
    const node = new Node(part);
    container.childNodes.push(node);
    container.last = node;
  }
  return container;
}
function clone(text: string): Node {
  return parse(text).firstChild!;
}
const first = clone('a,b');
console.log(first.label, first instanceof Node);
const doc = parse('x,y,z');
const tail: Node = doc.last!;
console.log(tail.label, doc.firstChild! === doc.childNodes[0]);
