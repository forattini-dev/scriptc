// The policy DSL types, imported type-only like raffel's policy/types.ts.
export type MatchLiteral = string | number | boolean | null
export interface MatchOperator {
  '=='?: MatchLiteral
  '!='?: MatchLiteral
  '<'?: number | string
  '>'?: number | string
  in?: readonly MatchLiteral[] | string
  regex?: string
  exists?: boolean
}
export type MatchValue = MatchLiteral | MatchOperator
export type MatchNode =
  | { anyOf: MatchNode[] }
  | { allOf: MatchNode[] }
  | { not: MatchNode }
  | { [path: string]: MatchValue | MatchNode | MatchNode[] }

export interface Policy {
  id: string
  effect: 'allow' | 'deny'
  match?: MatchNode
  condition?: (input: Record<string, string>) => boolean
}

