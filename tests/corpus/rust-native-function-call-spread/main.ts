// Recker's template engine invokes helpers with
// `helper.call(helperContext, ...params, blockOptions)`.
type Helper = (this: { prefix: string }, ...args: unknown[]) => string;
const join: Helper = function (this: { prefix: string }, ...args: unknown[]) {
  return `${this.prefix}${args.map(String).join('|')}`;
};
const context = { prefix: '> ' };
const params: unknown[] = ['a', 2, true];
const options = { hash: { strict: true } };
console.log(join.call(context, ...params, options.hash.strict));
console.log(join.call(context, ...[], 'only'), join.call({ prefix: '' }, 1, ...params));
