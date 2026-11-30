// A RegExp lastIndex store used as a value (Recker's HTML parser chains it):
// the expression yields the assigned value, not the stored ToLength result.
const markup = /<(\w+)>/g;
const data = '<a><b><c>';
let lastTextPos = 0;
markup.exec(data);
lastTextPos = markup.lastIndex = data.length + 1;
console.log(lastTextPos, markup.lastIndex, markup.exec(data) === null);
const negative = (markup.lastIndex = -3.5);
console.log(negative, markup.lastIndex, markup.exec(data)?.[1]);
let count = 0;
const next = (): number => ++count;
console.log((markup.lastIndex = next() + 2.5), markup.lastIndex, count, markup.exec(data)?.[1]);
