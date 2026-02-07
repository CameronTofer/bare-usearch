const test = require('brittle')
const { Index } = require('..')

test('constructor creates index with default options', function (t) {
  const index = new Index({ dimensions: 4 })
  t.ok(index)
  t.is(index.dimensions, 4)
  index.free()
})

test('constructor respects custom dimensions', function (t) {
  const index = new Index({ dimensions: 128 })
  t.is(index.dimensions, 128)
  index.free()
})

test('constructor respects custom metric', function (t) {
  const index = new Index({ dimensions: 4, metric: 'l2' })
  t.ok(index)
  index.free()
})

test('constructor respects custom quantization', function (t) {
  const index = new Index({ dimensions: 4, quantization: 'f16' })
  t.ok(index)
  index.free()
})

test('constructor respects custom connectivity', function (t) {
  const index = new Index({ dimensions: 4, connectivity: 32 })
  t.ok(index)
  index.free()
})

test('size returns 0 for empty index', function (t) {
  const index = new Index({ dimensions: 4 })
  t.is(index.size, 0)
  index.free()
})

test('dimensions returns configured value', function (t) {
  const index = new Index({ dimensions: 64 })
  t.is(index.dimensions, 64)
  index.free()
})

test('capacity returns a number > 0', function (t) {
  const index = new Index({ dimensions: 4 })
  t.ok(index.capacity > 0)
  index.free()
})

test('reserve increases capacity', function (t) {
  const index = new Index({ dimensions: 4 })
  const before = index.capacity
  index.reserve(before + 5000)
  t.ok(index.capacity >= before + 5000)
  index.free()
})

test('add increments size', function (t) {
  const index = new Index({ dimensions: 4 })
  t.is(index.size, 0)
  index.add(1, new Float32Array([1, 2, 3, 4]))
  t.is(index.size, 1)
  index.add(2, new Float32Array([5, 6, 7, 8]))
  t.is(index.size, 2)
  index.free()
})

test('search returns correct structure', function (t) {
  const index = new Index({ dimensions: 4 })
  index.add(1, new Float32Array([1, 0, 0, 0]))
  const result = index.search(new Float32Array([1, 0, 0, 0]), 5)
  t.ok(Array.isArray(result.keys))
  t.ok(result.distances instanceof Float32Array)
  t.is(typeof result.count, 'number')
  t.ok(result.count >= 1)
  index.free()
})

test('search finds nearest neighbors in correct order', function (t) {
  const index = new Index({ dimensions: 3, metric: 'l2' })
  // v0 at origin, v1 close, v2 far
  index.add(0, new Float32Array([0, 0, 0]))
  index.add(1, new Float32Array([1, 0, 0]))
  index.add(2, new Float32Array([10, 10, 10]))

  const result = index.search(new Float32Array([0, 0, 0]), 3)
  t.is(result.count, 3)
  // Nearest to origin should be key 0 itself
  t.is(result.keys[0], 0)
  // Next nearest should be key 1
  t.is(result.keys[1], 1)
  // Farthest should be key 2
  t.is(result.keys[2], 2)
  index.free()
})

test('remove decrements size', function (t) {
  const index = new Index({ dimensions: 4 })
  index.add(1, new Float32Array([1, 2, 3, 4]))
  index.add(2, new Float32Array([5, 6, 7, 8]))
  t.is(index.size, 2)
  index.remove(1)
  t.is(index.size, 1)
  index.free()
})

test('contains returns true for existing key', function (t) {
  const index = new Index({ dimensions: 4 })
  index.add(42, new Float32Array([1, 2, 3, 4]))
  t.ok(index.contains(42))
  index.free()
})

test('contains returns false for missing key', function (t) {
  const index = new Index({ dimensions: 4 })
  t.absent(index.contains(999))
  index.free()
})

test('get returns Float32Array with correct values', function (t) {
  const index = new Index({ dimensions: 4 })
  const vec = new Float32Array([0.1, 0.2, 0.3, 0.4])
  index.add(1, vec)
  const got = index.get(1)
  t.ok(got instanceof Float32Array)
  t.is(got.length, 4)
  for (let i = 0; i < 4; i++) {
    t.ok(Math.abs(got[i] - vec[i]) < 1e-5)
  }
  index.free()
})

test('get returns null for missing key', function (t) {
  const index = new Index({ dimensions: 4 })
  const got = index.get(999)
  t.is(got, null)
  index.free()
})

test('clear resets size to 0', function (t) {
  const index = new Index({ dimensions: 4 })
  index.add(1, new Float32Array([1, 2, 3, 4]))
  index.add(2, new Float32Array([5, 6, 7, 8]))
  t.is(index.size, 2)
  index.clear()
  t.is(index.size, 0)
  index.free()
})

test('free twice does not crash', function (t) {
  const index = new Index({ dimensions: 4 })
  index.free()
  index.free()
  t.pass('double free did not crash')
})
