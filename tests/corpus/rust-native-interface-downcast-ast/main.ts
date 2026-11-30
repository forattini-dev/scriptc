// Recker's template engine renders an AST typed by a base `ASTNode`
// interface and downcasts with `(node as TextNode).value` after switching on
// `node.type`. Downcast interfaces keep each node's own fields.
interface SourceLocation {
  line: number;
}
interface ASTNode {
  type: string;
  loc?: SourceLocation;
}
interface TextNode extends ASTNode {
  type: 'TextNode';
  value: string;
}
interface ExpressionNode extends ASTNode {
  type: 'ExpressionNode';
  path: string[];
  escape: boolean;
}
interface BlockNode extends ASTNode {
  type: 'BlockNode';
  name: string;
  children: ASTNode[];
}
function parse(source: string): ASTNode[] {
  const nodes: ASTNode[] = [];
  for (const part of source.split(/(\{\{[^}]+\}\})/)) {
    if (part.startsWith('{{')) {
      const expression: ExpressionNode = { type: 'ExpressionNode', path: part.slice(2, -2).trim().split('.'), escape: true, loc: { line: 1 } };
      nodes.push(expression);
    } else if (part) {
      const text: TextNode = { type: 'TextNode', value: part };
      nodes.push(text);
    }
  }
  return nodes;
}
function render(node: ASTNode, context: Record<string, unknown>): string {
  switch (node.type) {
    case 'TextNode':
      return (node as TextNode).value;
    case 'ExpressionNode': {
      const expression = node as ExpressionNode;
      let value: unknown = context;
      for (const key of expression.path) {
        value = (value as Record<string, unknown>)[key];
      }
      return `${value}${expression.loc ? '' : '?'}`;
    }
    case 'BlockNode': {
      const block = node as BlockNode;
      return `<${block.name}>${block.children.map((child) => render(child, context)).join('')}</${block.name}>`;
    }
    default:
      return '';
  }
}
const nodes = parse('Hello {{ user.name }}, you have {{ count }} items');
const block: BlockNode = { type: 'BlockNode', name: 'p', children: nodes };
const context = { user: { name: 'Ada' }, count: 3 };
console.log(nodes.map((node) => render(node, context)).join(''));
console.log(render(block, context), nodes.length, nodes[1].type);
