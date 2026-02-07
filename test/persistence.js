const test = require('brittle')
const path = require('path')
const fs = require('fs')
const os = require('os')
const { Index } = require('..')

function tmpFile () {
  return path.join(os.tmpdir(), 'bare-usearch-test-' + Date.now() + '.usearch')
}

test('save and load roundtrip preserves data', function (t) {
  const file = tmpFile()

  const index = new Index({ dimensions: 4, metric: 'l2' })
  index.add(1, new Float32Array([1, 2, 3, 4]))
  index.add(2, new Float32Array([5, 6, 7, 8]))
  index.save(file)
  index.free()

  const loaded = new Index({ dimensions: 4, metric: 'l2' })
  loaded.load(file)
  t.is(loaded.size, 2)
  t.ok(loaded.contains(1))
  t.ok(loaded.contains(2))

  const vec = loaded.get(1)
  t.ok(vec instanceof Float32Array)
  t.ok(Math.abs(vec[0] - 1) < 1e-5)

  loaded.free()
  try { fs.unlinkSync(file) } catch {}
})

test('view allows read-only access', function (t) {
  const file = tmpFile()

  const index = new Index({ dimensions: 4, metric: 'l2' })
  index.add(1, new Float32Array([1, 2, 3, 4]))
  index.save(file)
  index.free()

  const viewed = new Index({ dimensions: 4, metric: 'l2' })
  viewed.view(file)
  t.is(viewed.size, 1)
  t.ok(viewed.contains(1))
  viewed.free()

  try { fs.unlinkSync(file) } catch {}
})

test('search works on loaded index', function (t) {
  const file = tmpFile()

  const index = new Index({ dimensions: 3, metric: 'l2' })
  index.add(0, new Float32Array([0, 0, 0]))
  index.add(1, new Float32Array([1, 0, 0]))
  index.add(2, new Float32Array([10, 10, 10]))
  index.save(file)
  index.free()

  const loaded = new Index({ dimensions: 3, metric: 'l2' })
  loaded.load(file)
  const result = loaded.search(new Float32Array([0, 0, 0]), 3)
  t.is(result.count, 3)
  t.is(result.keys[0], 0)
  loaded.free()

  try { fs.unlinkSync(file) } catch {}
})

test('search works on viewed index', function (t) {
  const file = tmpFile()

  const index = new Index({ dimensions: 3, metric: 'l2' })
  index.add(0, new Float32Array([0, 0, 0]))
  index.add(1, new Float32Array([1, 0, 0]))
  index.save(file)
  index.free()

  const viewed = new Index({ dimensions: 3, metric: 'l2' })
  viewed.view(file)
  const result = viewed.search(new Float32Array([0, 0, 0]), 2)
  t.is(result.count, 2)
  t.is(result.keys[0], 0)
  viewed.free()

  try { fs.unlinkSync(file) } catch {}
})
