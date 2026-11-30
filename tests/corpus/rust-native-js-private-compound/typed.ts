// Typed private fields updated with compound and update expressions.
class Meter {
  #total: number = 0;
  #log: string = "";
  record(amount: number): number {
    this.#total += amount;
    this.#total *= 2;
    this.#log += `${amount};`;
    return this.#total++;
  }
  summary(): string {
    return `${--this.#total} ${this.#log}`;
  }
}
const meter = new Meter();
console.log(meter.record(3), meter.record(1), meter.summary());
