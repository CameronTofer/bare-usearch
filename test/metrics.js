const test = require('brittle')
const { Index } = require('..')

test('cosine: identical vectors have distance ~0', function (t) {
  const index = new Index({ dimensions: 3, metric: 'cos' })
  const vec = new Float32Array([1, 2, 3])
  index.add(0, vec)

  const result = index.search(vec, 1)
  t.is(result.count, 1)
  t.ok(result.distances[0] < 1e-5, 'distance should be ~0 for identical vector')
  index.free()
})

test('l2: known vector distances', function (t) {
  const index = new Index({ dimensions: 3, metric: 'l2' })
  index.add(0, new Float32Array([0, 0, 0]))
  index.add(1, new Float32Array([1, 0, 0]))
  index.add(2, new Float32Array([3, 4, 0]))

  const result = index.search(new Float32Array([0, 0, 0]), 3)
  t.is(result.count, 3)
  // l2sq distance to [0,0,0]: key 0 = 0, key 1 = 1, key 2 = 25
  t.ok(result.distances[0] < 1e-5, 'self distance should be ~0')
  t.ok(Math.abs(result.distances[1] - 1) < 1e-3, 'distance to [1,0,0] should be ~1')
  t.ok(Math.abs(result.distances[2] - 25) < 1e-3, 'distance to [3,4,0] should be ~25')
  index.free()
})

test('inner product: verify expected behavior', function (t) {
  const index = new Index({ dimensions: 3, metric: 'ip' })
  // Normalized vectors for inner product
  const a = new Float32Array([1, 0, 0])
  const b = new Float32Array([0, 1, 0])
  const c = new Float32Array([1, 0, 0]) // same direction as a

  index.add(0, a)
  index.add(1, b)
  index.add(2, c)

  // Searching with a=[1,0,0], key 0 and 2 should be closest (same direction)
  const result = index.search(a, 3)
  t.is(result.count, 3)
  // Keys 0 and 2 are identical vectors, should have smallest distance
  t.ok(result.keys[0] === 0 || result.keys[0] === 2)
  t.ok(result.keys[1] === 0 || result.keys[1] === 2)
  index.free()
})
