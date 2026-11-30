// Array.from over a live generator drains it in order (and runs its body
// lazily); a declared Iterable<T> that is really an array is cloned.
function* numbers(limit: number): Generator<number, void, unknown> {
  for (let value = 1; value <= limit; value += 1) {
    console.log("yield", value);
    yield value;
  }
  console.log("done", limit);
}

const drained = Array.from(numbers(3));
console.log(JSON.stringify(drained), drained.length);
console.log(Array.from(numbers(0)).length);

function words(fromArray: boolean): Iterable<string> {
  if (fromArray) return ["x", "y"];
  return (function* () {
    yield "p";
    yield "q";
  })();
}
console.log(Array.from(words(true)).join(","), Array.from(words(false)).join(","));

const live = numbers(2);
live.next();
console.log(JSON.stringify(Array.from(live)));
