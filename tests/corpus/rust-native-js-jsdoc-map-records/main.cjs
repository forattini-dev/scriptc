'use strict'
// undici's SnapshotRecorder keeps JSDoc-typed entries in a private Map and
// stores fresh object literals into it.
/**
 * @typedef {Object} SnapshotEntry
 * @property {{ method: string }} request
 * @property {Array<{ statusCode: number }>} responses
 * @property {number} callCount
 * @property {string} timestamp
 */
class Recorder {
  /** @type {Map<string, SnapshotEntry>} */
  #snapshots = new Map()
  record (hash, request, response) {
    const existing = this.#snapshots.get(hash)
    if (existing && existing.responses) {
      existing.responses.push(response)
      existing.callCount += 1
    } else {
      this.#snapshots.set(hash, {
        request,
        responses: [response],
        callCount: 0,
        timestamp: 'now'
      })
    }
    return this.#snapshots.has(hash)
  }
  describe (hash) {
    const entry = this.#snapshots.get(hash)
    return `${entry.request.method} ${entry.responses.map((r) => r.statusCode).join('/')} ${entry.callCount}`
  }
}
const recorder = new Recorder()
recorder.record('a', { method: 'GET' }, { statusCode: 200 })
recorder.record('a', { method: 'GET' }, { statusCode: 304 })
console.log(recorder.record('b', { method: 'POST' }, { statusCode: 201 }), recorder.describe('a'), recorder.describe('b'))
