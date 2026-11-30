'use strict';
// grpc-js's DNS resolver flattens settled lookups with a spread accumulator
// starting from an empty array literal (and counts with an object seed).
function flatten(records) {
  const addresses = records.reduce((acc, result) => {
    return result.status === 'fulfilled' ? [...acc, ...result.value] : acc;
  }, []);
  const counts = records.reduce((acc, result) => {
    acc[result.status] = (acc[result.status] || 0) + 1;
    return acc;
  }, {});
  return addresses.join('+') + ' ' + JSON.stringify(counts);
}
console.log(flatten([{ status: 'fulfilled', value: ['a', 'b'] }, { status: 'rejected', reason: 1 }, { status: 'fulfilled', value: ['c'] }]));
