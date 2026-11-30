// A parameter typed `string | Expression | ((builder) => Builder)` narrowed by
// `typeof x === 'function'` leaves `string | Expression` in the else branch.
// Storing that remainder into an index-signature options record (whose own
// recursive Expression shape is interned separately) must keep the value.
export interface FilterExpression {
  and?: FilterExpression[];
  or?: FilterExpression[];
  not?: FilterExpression;
  eq?: [string, unknown];
  contains?: [string, string];
  raw?: string;
}

export interface ExpandOption {
  property: string;
  select?: string[];
  expand?: ExpandOption[];
  filter?: string | FilterExpression;
  top?: number;
}

export interface QueryOptions {
  $select?: string | string[];
  $expand?: string | string[] | ExpandOption[];
  $filter?: string | FilterExpression;
  $top?: number;
  [key: string]: unknown;
}

export class FilterBuilder {
  private parts: string[] = [];

  eq(property: string, value: unknown): this {
    this.parts.push(`${property} eq ${JSON.stringify(value)}`);
    return this;
  }

  build(): string {
    return this.parts.join(" and ");
  }
}

class Query<T = unknown> {
  private queryOptions: QueryOptions = {};
  private sample?: T;

  select(...properties: string[]): this {
    this.queryOptions.$select = properties;
    return this;
  }

  expand(...properties: (string | ExpandOption)[]): this {
    const hasExpandOptions = properties.some((p) => typeof p !== "string");
    if (hasExpandOptions) {
      this.queryOptions.$expand = properties as ExpandOption[];
    } else {
      this.queryOptions.$expand = properties as string[];
    }
    return this;
  }

  custom(key: string, value: unknown): this {
    this.queryOptions[key] = value;
    return this;
  }

  options(): QueryOptions {
    return this.queryOptions;
  }

  filter(filter: string | FilterExpression | ((builder: FilterBuilder) => FilterBuilder)): this {
    if (typeof filter === "function") {
      const builder = new FilterBuilder();
      this.queryOptions.$filter = filter(builder).build();
    } else {
      this.queryOptions.$filter = filter;
    }
    return this;
  }

  top(count: number): this {
    this.queryOptions.$top = count;
    return this;
  }

  render(): string {
    const filter = this.queryOptions.$filter;
    if (filter === undefined) return "none";
    if (typeof filter === "string") return "text:" + filter;
    return "expr:" + format(filter);
  }
}

function describe(options: QueryOptions): string {
  const out: string[] = [];
  if (options.$filter) {
    const filter = typeof options.$filter === "string" ? options.$filter : format(options.$filter);
    out.push("$filter=" + filter);
  }
  if (Array.isArray(options.$expand)) {
    for (const item of options.$expand) {
      if (typeof item === "string") out.push("$expand=" + item);
      else out.push("$expand=" + item.property + (item.filter ? "(" + (typeof item.filter === "string" ? item.filter : format(item.filter)) + ")" : ""));
    }
  }
  if (options.$top !== undefined) out.push("$top=" + options.$top);
  return out.join("&");
}

function format(expr: FilterExpression): string {
  const parts: string[] = [];
  if (expr.eq) parts.push(`${expr.eq[0]} eq ${JSON.stringify(expr.eq[1])}`);
  if (expr.contains) parts.push(`contains(${expr.contains[0]},'${expr.contains[1]}')`);
  if (expr.and) parts.push(expr.and.map(format).join(" and "));
  if (expr.or) parts.push("(" + expr.or.map(format).join(" or ") + ")");
  if (expr.not) parts.push("not " + format(expr.not));
  return parts.join(" ");
}

console.log(new Query().render());
console.log(new Query().filter("Name eq 'Ada'").render());
console.log(new Query().filter((b) => b.eq("Age", 36).eq("City", "London")).render());
console.log(new Query().filter({ eq: ["Id", 7] }).top(3).render());
console.log(
  new Query()
    .filter({ and: [{ eq: ["A", 1] }, { contains: ["B", "x"] }], not: { or: [{ eq: ["C", true] }] } })
    .render(),
);
console.log(describe(new Query().filter({ eq: ["Kind", "x"] }).expand("Owner", "Tags").top(2).options()));
console.log(describe(new Query<number>().expand({ property: "Items", filter: { raw: "Qty gt 1" } }).custom("$search", "blue").options()));
