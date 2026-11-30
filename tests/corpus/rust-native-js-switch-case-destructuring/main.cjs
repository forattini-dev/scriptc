'use strict';
// grpc-js's load-balancing call destructures inside an unbraced switch case.
function restrict(code, details) {
  return code === 13 ? { code: 14, details: `restricted: ${details}` } : { code, details };
}
function describe(pick) {
  switch (pick.type) {
    case 'COMPLETE':
      return `ok:${pick.address}`;
    case 'DROP':
      const { code, details } = restrict(pick.status.code, pick.status.details);
      const [first, , third = 'none'] = details.split(' ');
      return `drop:${code}:${details}:${first}:${third}`;
    default:
      return 'queue';
  }
}
console.log(describe({ type: 'COMPLETE', address: '10.0.0.1' }));
console.log(describe({ type: 'DROP', status: { code: 13, details: 'lb gone' } }));
console.log(describe({ type: 'DROP', status: { code: 2, details: 'a b c' } }), describe({ type: 'X' }));
