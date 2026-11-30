// Loose equality on typed operands: same representation is strict equality,
// mixed representations follow IsLooselyEqual's coercions.
let pending = 0;
function settle(step: number): boolean {
  pending -= step;
  return 0 == pending;
}
pending = 2;
console.log(settle(1), settle(1), pending != 0);

const label: string = "1";
const count: number = 1;
const flag = (count > 0) as boolean;
console.log(label == "1", label != "2", flag == true, flag != false);
console.log((label as unknown) == count, (count as unknown) == flag, ("" as unknown) == 0);

const left = { id: 1 };
const same = left;
const other = { id: 1 };
console.log(left == same, left == other, left != other);

function pick(value: string | number): boolean {
  return value == 1;
}
console.log(pick("1"), pick(1), pick("01"), pick(2));

function both(a: string | number, b: string | number): boolean {
  return a == b;
}
console.log(both("2", 2), both("a", "a"), both(3, "4"));
const nan = Number("x");
console.log(nan == nan, (null as unknown) == undefined, (0 as unknown) == null);
