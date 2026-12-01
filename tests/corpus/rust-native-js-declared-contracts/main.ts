// zod v3 shapes: a JavaScript implementation whose declarations publish a
// discriminated issue union, a context object and a generic Map result.
import { addIssueToContext, ZodMap } from 'zodlike';
const ctx = { common: { issues: [] as { code: string; message: string }[] }, path: ['items', 2], data: [1, 2, 3] };
for (const length of [1, 5]) {
  const tooBig = length > 3;
  addIssueToContext(ctx, {
    code: tooBig ? 'too_big' : 'too_small',
    minimum: (tooBig ? undefined : 2) as number,
    maximum: (tooBig ? 3 : undefined) as number,
    inclusive: true,
  });
}
addIssueToContext(ctx, { code: 'invalid_type', expected: 'string', received: 'number', message: 'Expected string' });
console.log(ctx.common.issues.map((issue) => `${issue.code}:${issue.message}`).join(' | '));
const map = new ZodMap()._parse([['a', 1], ['b', 2]]);
console.log(map.status, map.value.size, map.value.get('b'), map.value instanceof Map);
