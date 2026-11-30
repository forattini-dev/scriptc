// Recker's HTML parser shape: an abstract Node with `text` implemented by
// getters of different native result ABIs, a matcher whose `isTag` is called
// directly and through a JavaScript selector engine, and tryFn's
// `Object.isExtensible` check.
import { selectIds } from './select.mjs';

abstract class Node {
  abstract nodeType: number;
  abstract text: string;
  childNodes: Node[] = [];
}
class TextNode extends Node {
  nodeType = 3;
  value: string;
  constructor(value: string) { super(); this.value = value; }
  get text() { return this.value.trim(); }
}
class HTMLElement extends Node {
  nodeType = 1;
  tag: string;
  attrs: Record<string, string>;
  constructor(tag: string, attrs: Record<string, string> = {}) { super(); this.tag = tag; this.attrs = attrs; }
  get text(): string { return this.childNodes.map((child) => child.text).join(''); }
  getAttribute(name: string): string | undefined { return this.attrs[name]; }
}

function isTag(node: Node): node is HTMLElement {
  return !!node && node.nodeType === 1;
}
function getAttributeValue(elem: HTMLElement, name: string) {
  return isTag(elem) ? elem.getAttribute(name) : undefined;
}
function getName(elem: HTMLElement) { return elem.tag; }
function getChildren(node: Node) { return node.childNodes; }

const root = new HTMLElement('div', { id: 'main' });
const span = new HTMLElement('span', { id: 'x' });
span.childNodes.push(new TextNode(' hi '));
root.childNodes.push(span, new TextNode(' there'));
console.log(selectIds({ isTag, getAttributeValue, getName, getChildren }, [root]));
console.log(isTag(root), isTag(span.childNodes[0]), JSON.stringify(root.text));

const error = new Error('boom');
const frozen = Object.freeze({ a: 1 });
console.log(Object.isExtensible(error), Object.isExtensible(frozen), Object.isExtensible(1), Object.isExtensible({}));
const list = [1, 2];
const frozenList = Object.freeze([3]);
console.log(Object.isFrozen(list), Object.isFrozen(frozenList), Object.isExtensible(list), Object.isFrozen(root));
