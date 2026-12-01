// An outer generator's throw() while delegating with yield* reaches the
// delegate, which may catch it and keep going; a delegate without a throw
// method is closed and a TypeError is raised.
function* inner(): Generator<string, string, unknown> {
  try {
    yield "a";
    yield "b";
  } catch (error) {
    yield "caught " + (error as Error).message;
  }
  return "inner-done";
}
function* outer(): Generator<string, void, unknown> {
  const result = yield* inner();
  yield "result " + result;
}
const g: any = outer();
console.log(JSON.stringify([g.next(), g.throw(new Error("boom")), g.next(), g.next()]));

const closed: string[] = [];
const noThrow = {
  [Symbol.iterator]() {
    let n = 0;
    return {
      next: () => ({ value: n++, done: false }),
      return: () => { closed.push("return"); return { value: undefined, done: true }; },
    };
  },
};
function* overDynamic(source: any): Generator<unknown, void, unknown> {
  yield* source;
}
const d: any = overDynamic(noThrow);
d.next();
try {
  d.throw(new Error("x"));
} catch (error) {
  console.log((error as Error).constructor.name, (error as Error).message, closed.join(","));
}
const catching = {
  [Symbol.iterator]() {
    let state = 0;
    return {
      next: () => ({ value: "n" + state++, done: state > 3 }),
      throw: (error: Error) => ({ value: "handled " + error.message, done: false }),
    };
  },
};
const c: any = overDynamic(catching);
console.log(JSON.stringify([c.next(), c.throw(new Error("e1")), c.next()]));
