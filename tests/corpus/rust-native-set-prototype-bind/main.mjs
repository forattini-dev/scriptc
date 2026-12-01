// jose's checkAudiencePresence borrows Set.prototype.has bound to a fresh Set
// as the `some` predicate.
const checkAudiencePresence = (audPayload, audOption) => {
  if (typeof audPayload === 'string') return audOption.includes(audPayload);
  if (Array.isArray(audPayload)) return audOption.some(Set.prototype.has.bind(new Set(audPayload)));
  return false;
};
console.log(checkAudiencePresence(['api', 'web'], ['web']), checkAudiencePresence(['api'], ['web', 'cli']), checkAudiencePresence('web', ['web']), checkAudiencePresence(1, ['web']));
const seen = new Set(['a', 'b']);
const forget = Set.prototype.delete.bind(seen);
console.log(forget('a'), forget('z'), seen.size, [...seen].join(','));
