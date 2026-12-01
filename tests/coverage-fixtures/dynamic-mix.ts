// Mixes every blocker kind the report distinguishes: JSR2011 (operations
// on any-typed values past the honest static subset — the binding itself
// compiles now), JSR2010 (__island_eval) —
// all of which RUN under --dynamic — and static rejections that no flag
// fixes.
const v: any = 21;
const doubled = v * 2;
const root = Math.cbrt(81);
const up = (19.99).toPrecision(3);
const parsed = Number.parseFloat("1.5"); // the global's string form is static now; the Number static keeps the island
