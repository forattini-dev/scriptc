// raffel's policy DSL: a recursive union whose dictionary arm holds values,
// nested nodes and arrays of nodes, reached first through an optional field
// (`match?: MatchNode`) of a policy that a factory may not return.
import type { MatchLiteral, MatchNode, MatchOperator, Policy } from './types.js'

function defaultMatch(strict: boolean): MatchNode | undefined {
  return strict ? { role: 'admin' } : undefined
}

type Enforcer = (input: Record<string, string>) => boolean

function firstPolicy(policies: readonly Policy[] | undefined): Policy | undefined {
  return policies && policies.length > 0 ? policies[0] : undefined
}

function matches(node: MatchNode, input: Record<string, string>): boolean {
  const record = node as Record<string, unknown>
  if (Array.isArray(record.anyOf)) return (record.anyOf as MatchNode[]).some((child) => matches(child, input))
  if (Array.isArray(record.allOf)) return (record.allOf as MatchNode[]).every((child) => matches(child, input))
  if (record.not !== undefined && typeof record.not === 'object') return !matches(record.not as MatchNode, input)
  return Object.entries(record).every(([path, expected]) => {
    if (expected !== null && typeof expected === 'object') {
      const operator = expected as MatchOperator
      if (Array.isArray(operator.in)) return operator.in.includes(input[path] ?? null)
      return input[path] === operator['==']
    }
    return input[path] === expected
  })
}

function createEnforcer(policies: readonly Policy[] | undefined): Enforcer | undefined {
  const policy = firstPolicy(policies)
  if (!policy) return undefined
  return (input) => {
    const matched = (policy.match ? matches(policy.match, input) : true) && (policy.condition?.(input) ?? true)
    return policy.effect === 'allow' ? matched : !matched
  }
}

const policies: Policy[] = [
  {
    id: 'admins',
    effect: 'allow',
    match: { anyOf: [{ role: 'admin' }, { allOf: [{ role: 'staff' }, { not: { team: { in: ['ops', 'qa'] } } }] }] },
    condition: (input) => input.tenant !== 'blocked',
  },
]
const enforce = createEnforcer(policies)
console.log(typeof createEnforcer(undefined), typeof enforce, Object.keys(defaultMatch(true) ?? {}).join(','), defaultMatch(false) === undefined)
const inputs: Record<string, string>[] = [
  { role: 'admin', tenant: 'a' },
  { role: 'staff', team: 'dev', tenant: 'a' },
  { role: 'staff', team: 'ops', tenant: 'a' },
  { role: 'admin', tenant: 'blocked' },
]
for (const input of inputs) {
  console.log(JSON.stringify(input), enforce?.(input))
}
