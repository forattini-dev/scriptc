'use strict';
// yaml's YAMLMap.toJSON(_, ctx, Type) builds `Type ? new Type() : ctx?.mapAsMap
// ? new Map() : {}` and YAMLSet passes the Set constructor itself.
function addPairToJSMap(map, key, value) {
  if (map instanceof Map) map.set(key, value);
  else if (map instanceof Set) map.add(key);
  else map[key] = value;
  return map;
}
class YAMLMap {
  constructor(items) { this.items = items; }
  toJSON(_, ctx, Type) {
    const map = Type ? new Type() : ctx?.mapAsMap ? new Map() : {};
    for (const [key, value] of this.items) addPairToJSMap(map, key, value);
    return map;
  }
}
class YAMLSet extends YAMLMap {
  toJSON(_, ctx) { return super.toJSON(_, ctx, Set); }
}
const set = new YAMLSet([['a', null], ['b', null]]).toJSON();
console.log(set instanceof Set, set.size, set.has('b'), typeof Set);
const map = new YAMLMap([['x', 1]]).toJSON(undefined, { mapAsMap: true });
console.log(map instanceof Map, map.get('x'));
console.log(JSON.stringify(new YAMLMap([['y', 2]]).toJSON()));
