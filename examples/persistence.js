const { Index } = require('..')

const INDEX_PATH = './test-index.usearch'

// Generate a random vector
function randomVector (dims) {
  const vec = new Float32Array(dims)
  for (let i = 0; i < dims; i++) {
    vec[i] = Math.random() - 0.5
  }
  return vec
}

// Create and populate an index
console.log('Creating index...')
const index = new Index({
  dimensions: 64,
  metric: 'l2'
})

console.log('Adding 500 vectors...')
for (let i = 0; i < 500; i++) {
  index.add(i, randomVector(64))
}
console.log('Index size:', index.size)

// Save to disk
console.log('\nSaving to', INDEX_PATH)
index.save(INDEX_PATH)
index.free()

// Create new index and load
console.log('\nCreating new index and loading from disk...')
const loaded = new Index({
  dimensions: 64,
  metric: 'l2'
})
loaded.load(INDEX_PATH)
console.log('Loaded index size:', loaded.size)

// Verify search still works
const results = loaded.search(randomVector(64), 3)
console.log('Search results:', results.keys)

loaded.free()
console.log('\nDone!')
