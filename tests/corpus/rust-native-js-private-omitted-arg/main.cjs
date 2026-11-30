'use strict'
// undici's Cache calls `this.#queryCache(request, options)` and lets the
// JSDoc-typed `targetStorage` default to the instance list.
/** @typedef {[string, string][]} requestResponseList */
class Cache {
  /** @type {requestResponseList} */
  #relevant = [['a', '1'], ['b', '2']]
  /**
   * @param {string} query
   * @param {{ ignoreCase?: boolean }} options
   * @param {requestResponseList} targetStorage
   * @returns {requestResponseList}
   */
  #queryCache (query, options, targetStorage) {
    const storage = targetStorage ?? this.#relevant
    return storage.filter(([key]) => options.ignoreCase ? key.toLowerCase() === query.toLowerCase() : key === query)
  }
  match (query) { return this.#queryCache(query, {}).map(([, value]) => value).join(',') }
  matchIn (query, list) { return this.#queryCache(query, { ignoreCase: true }, list).length }
}
const cache = new Cache()
console.log(cache.match('a'), cache.match('z') === '', cache.matchIn('B', [['b', 'x'], ['B', 'y']]))
