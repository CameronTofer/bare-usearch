const { Index } = require('..')

// Create a new index with 128 dimensions using cosine similarity
const index = new Index({
  dimensions: 128,
  metric: 'cos'
})

console.log('Created index with', index.dimensions, 'dimensions')

// Generate some random vectors
function randomVector (dims) {
  const vec = new Float32Array(dims)
  for (let i = 0; i < dims; i++) {
    vec[i] = Math.random() - 0.5
  }
  return vec
}

// Add 1000 vectors
console.log('Adding 1000 vectors...')
for (let i = 0; i < 1000; i++) {
  index.add(i, randomVector(128))
}
console.log('Index size:', index.size)

// Search for nearest neighbors
const query = randomVector(128)
console.log('\nSearching for 5 nearest neighbors...')
const results = index.search(query, 5)

console.log('Found', results.count, 'results:')
for (let i = 0; i < results.count; i++) {
  console.log('  Key:', results.keys[i], 'Distance:', results.distances[i].toFixed(4))
}

// Check if a key exists
console.log('\nContains key 42:', index.contains(42))
console.log('Contains key 9999:', index.contains(9999))

// Get a vector back
const vec = index.get(42)
console.log('\nRetrieved vector for key 42:', vec ? vec.slice(0, 5) : null, '...')

// Remove a vector
console.log('\nRemoving key 42...')
index.remove(42)
console.log('Contains key 42:', index.contains(42))

// Cleanup
index.free()
console.log('\nDone!')
