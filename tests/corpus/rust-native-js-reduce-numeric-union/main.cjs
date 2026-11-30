'use strict';
// grpc-js's outlier detection averages `successRates.reduce((a, b) => a + b)`
// over values computed from unannotated counters, so each element is
// `number | bigint` and the seedless accumulator is that union.
function mean(entries) {
  const successRates = [];
  for (const entry of entries) {
    const successes = entry.ok;
    const failures = entry.bad;
    successRates.push(successes / (successes + failures));
  }
  return successRates.reduce((a, b) => a + b);
}
function attempt(label, run) {
  try {
    console.log(label, run());
  } catch (error) {
    console.log(label, error.name, error.message);
  }
}
attempt('numbers', () => mean([{ ok: 3, bad: 1 }, { ok: 1, bad: 1 }, { ok: 0, bad: 2 }]));
attempt('bigints', () => String(mean([{ ok: 30n, bad: 10n }, { ok: 9n, bad: 1n }])));
attempt('mixed', () => mean([{ ok: 3, bad: 1 }, { ok: 9n, bad: 1n }]));
attempt('empty', () => mean([]));
