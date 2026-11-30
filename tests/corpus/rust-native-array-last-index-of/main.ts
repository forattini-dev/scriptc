// Array.prototype.lastIndexOf with and without fromIndex on typed and erased arrays.
const numbers = [1, 2, 3, 2, 1, NaN];
console.log(numbers.lastIndexOf(2), numbers.lastIndexOf(2, 2), numbers.lastIndexOf(2, -3));
console.log(numbers.lastIndexOf(1, -1), numbers.lastIndexOf(1, -6), numbers.lastIndexOf(1, -7));
console.log(numbers.lastIndexOf(9), numbers.lastIndexOf(NaN), numbers.lastIndexOf(3, 100));
console.log(numbers.lastIndexOf(1, NaN), numbers.lastIndexOf(1, -Infinity), numbers.lastIndexOf(1, 0.9));
const empty: number[] = [];
console.log(empty.lastIndexOf(1), empty.lastIndexOf(1, 5));

const nodes = [{ id: 'a' }, { id: 'b' }];
const shared = nodes[0];
nodes.push(shared);
console.log(nodes.lastIndexOf(shared), nodes.lastIndexOf(shared, 1), nodes.lastIndexOf({ id: 'a' }));

const words: string[] = ['x', 'y', 'x'];
console.log(words.lastIndexOf('x'), words.lastIndexOf('x', 1), words.lastIndexOf('z'));

const sparse: (number | undefined)[] = [1, undefined, 3];
sparse[6] = 1;
console.log(sparse.lastIndexOf(undefined), sparse.lastIndexOf(1), sparse.lastIndexOf(1, 5), sparse.lastIndexOf(3, -5));

const loose: unknown = [0, 'a', 0, null];
const erased = loose as unknown[];
console.log(erased.lastIndexOf(0), erased.lastIndexOf(null), erased.lastIndexOf(0, 1), erased.lastIndexOf('a', -4));
