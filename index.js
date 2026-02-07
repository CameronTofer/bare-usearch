const binding = require('./binding')

class Index {
  constructor (opts = {}) {
    this._handle = binding.init(opts)
  }

  get size () {
    return binding.size(this._handle)
  }

  get dimensions () {
    return binding.dimensions(this._handle)
  }

  get capacity () {
    return binding.capacity(this._handle)
  }

  reserve (capacity) {
    binding.reserve(this._handle, capacity)
  }

  add (key, vector) {
    if (!(vector instanceof Float32Array)) {
      vector = new Float32Array(vector)
    }
    binding.add(this._handle, key, vector)
  }

  search (query, k = 10) {
    if (!(query instanceof Float32Array)) {
      query = new Float32Array(query)
    }
    const result = binding.search(this._handle, query, k)
    // Convert BigUint64Array keys to regular numbers for convenience
    const keys = new Array(result.count)
    for (let i = 0; i < result.count; i++) {
      keys[i] = Number(result.keys[i])
    }
    return {
      keys,
      distances: result.distances,
      count: result.count
    }
  }

  remove (key) {
    return binding.remove(this._handle, key)
  }

  contains (key) {
    return binding.contains(this._handle, key)
  }

  get (key) {
    return binding.get(this._handle, key)
  }

  save (path) {
    binding.save(this._handle, path)
  }

  load (path) {
    binding.load(this._handle, path)
  }

  view (path) {
    binding.view(this._handle, path)
  }

  clear () {
    binding.clear(this._handle)
  }

  free () {
    if (this._handle) {
      binding.free(this._handle)
      this._handle = null
    }
  }
}

module.exports = { Index, binding }
