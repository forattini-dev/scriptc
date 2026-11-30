'use strict'
// undici's lib/util/runtime-features.js: a module-level instance exported by
// name and destructured by its requirers.
class RuntimeFeatures {
  #map = new Map()
  has (feature) { return this.#map.get(feature) ?? this.#detect(feature) }
  set (feature, value) { this.#map.set(feature, value) }
  #detect (feature) {
    const result = feature.length > 3
    this.#map.set(feature, result)
    return result
  }
}
const instance = new RuntimeFeatures()
module.exports.runtimeFeatures = instance
module.exports.default = instance
