console.log('Loading binding...')
const binding = require.addon('.')
console.log('Binding loaded:', Object.keys(binding))

console.log('Creating index...')
const handle = binding.init({ dimensions: 4 })
console.log('Handle:', handle)

console.log('Getting size...')
const size = binding.size(handle)
console.log('Size:', size)

console.log('Adding vector...')
binding.add(handle, 1, new Float32Array([0.1, 0.2, 0.3, 0.4]))
console.log('Added!')

console.log('Size after add:', binding.size(handle))

binding.free(handle)
console.log('Done!')
