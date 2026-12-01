'use strict';
// OpenTelemetry's TraceStateImpl keeps a Map in a JavaScript class field and
// clones it with `new Map(this._internalState)` before every update.
class TraceStateImpl {
  constructor(rawTraceState) {
    this._internalState = new Map();
    if (rawTraceState) this._parse(rawTraceState);
  }
  set(key, value) {
    const traceState = this._clone();
    if (traceState._internalState.has(key)) traceState._internalState.delete(key);
    traceState._internalState.set(key, value);
    return traceState;
  }
  get(key) { return this._internalState.get(key); }
  serialize() {
    return Array.from(this._internalState.keys())
      .reduceRight((agg, key) => { agg.push(key + '=' + this.get(key)); return agg; }, [])
      .join(',');
  }
  _parse(rawTraceState) {
    this._internalState = rawTraceState.split(',').reduceRight((agg, part) => {
      const member = part.trim();
      const i = member.indexOf('=');
      if (i !== -1) agg.set(member.slice(0, i), member.slice(i + 1));
      return agg;
    }, new Map());
  }
  _clone() {
    const traceState = new TraceStateImpl();
    traceState._internalState = new Map(this._internalState);
    return traceState;
  }
}
const base = new TraceStateImpl('a=1, b=2');
const next = base.set('c', '3').set('a', '9');
console.log(base.serialize(), '|', next.serialize(), '|', base.get('a'), next.get('a'));
