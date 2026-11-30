// A module namespace stored into JavaScript objects (css-select's
// `{ adapter: DomUtils }` default options) keeps one namespace identity.
import * as DomUtils from './utils.mjs';

const defaultEquals = (a, b) => a === b;
const defaultOptions = {
  adapter: DomUtils,
  equals: defaultEquals,
};

function convertOptionFormats(options) {
  const opts = options ?? defaultOptions;
  opts.adapter ?? (opts.adapter = DomUtils);
  opts.equals ?? (opts.equals = opts.adapter?.equals ?? defaultEquals);
  return opts;
}

const node = { type: 'tag', name: 'div' };
const fallback = convertOptionFormats(undefined);
console.log(fallback.adapter.isTag(node), fallback.adapter.getName(node));
const custom = convertOptionFormats({});
console.log(custom.adapter === fallback.adapter, custom.equals === DomUtils.equals);
console.log(custom.equals(1, 1), Object.keys(custom.adapter).sort().join(','));
console.log(typeof custom.adapter.isTag, custom.adapter.isTag({ type: 'text' }));
console.log(custom.adapter.DocumentPosition.PRECEDING, custom.adapter.DocumentPosition[1]);
console.log(custom.adapter.DocumentPosition === DomUtils.DocumentPosition);
