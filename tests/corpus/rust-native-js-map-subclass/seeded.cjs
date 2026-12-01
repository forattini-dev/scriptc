'use strict';
// Seeding a Map subclass from entries through super(entries) is refused.
class Registry extends Map {
  constructor(entries) {
    super(entries);
  }
}
console.log(new Registry([['a', 1]]).get('a'));
