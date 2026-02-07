const { Index } = require('..')

// =============================================================================
// Sample Dataset: Statements from various topics
// =============================================================================

const statements = [
  // Economy / Finance (cluster 1)
  "The stock market reached record highs this quarter",
  "Inflation rates are causing concern among economists",
  "The Federal Reserve announced a rate hike",
  "GDP growth exceeded analyst expectations",
  "Unemployment numbers dropped to a five-year low",
  "Consumer spending increased during the holiday season",
  "Bond yields are rising amid economic uncertainty",
  "The housing market shows signs of cooling",
  
  // Climate / Environment (cluster 2)
  "Global temperatures hit a new record this year",
  "Renewable energy investments are surging worldwide",
  "Scientists warn of accelerating ice sheet melt",
  "Carbon emissions must be reduced by half by 2030",
  "Extreme weather events are becoming more frequent",
  "Solar panel installations doubled last year",
  "Ocean acidification threatens marine ecosystems",
  "New climate policy targets net zero by 2050",
  
  // Technology / AI (cluster 3)
  "AI startup raises massive funding round",
  "New language models show improved reasoning",
  "Tech layoffs continue across Silicon Valley",
  "Chip shortage affects electronics production",
  "Cloud computing revenue grows significantly",
  "Cybersecurity threats are on the rise",
  "New smartphone features advanced AI capabilities",
  "Open source AI models gain popularity",
  
  // Health / Medicine (cluster 4)
  "New vaccine shows promising trial results",
  "Mental health awareness is increasing globally",
  "Healthcare costs continue to rise",
  "Breakthrough in cancer treatment announced",
  "Exercise linked to improved cognitive function",
  "New drug approved for rare disease treatment",
  "Telemedicine adoption accelerated post-pandemic",
  "Sleep quality affects overall health outcomes",
  
  // Sports (cluster 5)
  "Championship game draws record viewership",
  "Star player signs historic contract extension",
  "Olympic committee announces host city",
  "Team advances to playoff semifinals",
  "Injury sidelines key player for season",
  "New stadium construction begins downtown",
  "Coach resigns after disappointing season",
  "Rookie breaks scoring record in debut",
]

// =============================================================================
// Simple Embedding Generator (for demonstration)
// In production, replace with OpenAI, Cohere, or local model embeddings
// =============================================================================

// Topic keywords that help create meaningful clusters
const topicKeywords = {
  economy: ['stock', 'market', 'inflation', 'fed', 'gdp', 'growth', 'unemployment', 'rate', 'spending', 'bond', 'housing', 'economic', 'economy', 'consumer', 'analyst'],
  climate: ['climate', 'temperature', 'renewable', 'energy', 'carbon', 'emissions', 'weather', 'solar', 'ocean', 'ice', 'environment', 'net zero', 'warming', 'scientists'],
  tech: ['ai', 'tech', 'startup', 'chip', 'cloud', 'cyber', 'smartphone', 'silicon', 'computing', 'software', 'model', 'open source', 'language model', 'funding'],
  health: ['vaccine', 'health', 'medical', 'drug', 'cancer', 'treatment', 'disease', 'exercise', 'sleep', 'cognitive', 'telemedicine', 'healthcare', 'trial'],
  sports: ['championship', 'player', 'team', 'olympic', 'playoff', 'stadium', 'coach', 'rookie', 'season', 'game', 'scoring', 'contract', 'injury']
}

function generateEmbedding(text, dims = 64) {
  const embedding = new Float32Array(dims)
  const lower = text.toLowerCase()
  
  // Base: hash-based pseudo-random values for uniqueness
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i)
    hash |= 0
  }
  
  for (let i = 0; i < dims; i++) {
    // Deterministic pseudo-random based on text hash
    const seed = hash + i * 31
    embedding[i] = (Math.sin(seed) * 0.3)
  }
  
  // Topic signal: boost dimensions based on keyword matches
  const topicDims = {
    economy: [0, 1, 2, 3, 4],
    climate: [10, 11, 12, 13, 14],
    tech: [20, 21, 22, 23, 24],
    health: [30, 31, 32, 33, 34],
    sports: [40, 41, 42, 43, 44]
  }
  
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    const matchCount = keywords.filter(kw => lower.includes(kw)).length
    if (matchCount > 0) {
      const dims = topicDims[topic]
      for (const d of dims) {
        embedding[d] += matchCount * 0.5
      }
    }
  }
  
  // Normalize to unit length (important for cosine similarity)
  let norm = 0
  for (let i = 0; i < dims; i++) norm += embedding[i] * embedding[i]
  norm = Math.sqrt(norm)
  if (norm > 0) {
    for (let i = 0; i < dims; i++) embedding[i] /= norm
  }
  
  return embedding
}

// =============================================================================
// Topic Extraction using USearch
// =============================================================================

function extractTopics(statements, embeddings, numTopics = 10) {
  const dims = embeddings[0].length
  const index = new Index({ dimensions: dims, metric: 'cos' })
  
  // Add all embeddings to the index
  embeddings.forEach((emb, i) => index.add(i, emb))
  
  console.log(`Built index with ${index.size} vectors\n`)
  
  // Step 1: Calculate density score for each statement
  // Statements at the "center" of clusters have many close neighbors
  const densityScores = []
  
  for (let i = 0; i < statements.length; i++) {
    const results = index.search(embeddings[i], Math.min(15, statements.length))
    
    // Density = sum of (1 / distance) for close neighbors
    let density = 0
    let closeCount = 0
    
    for (let j = 0; j < results.count; j++) {
      if (results.keys[j] === i) continue // Skip self
      
      const dist = results.distances[j]
      if (dist < 0.5) { // Only count close neighbors
        density += 1 / (dist + 0.01)
        closeCount++
      }
    }
    
    densityScores.push({
      idx: i,
      statement: statements[i],
      density,
      closeNeighbors: closeCount
    })
  }
  
  // Sort by density (highest first)
  densityScores.sort((a, b) => b.density - a.density)
  
  // Step 2: Select topic centers that are diverse (not too similar to each other)
  const topicCenters = []
  const usedIndices = new Set()
  
  for (const candidate of densityScores) {
    if (topicCenters.length >= numTopics) break
    if (usedIndices.has(candidate.idx)) continue
    
    // Check distance to existing topic centers
    let tooSimilar = false
    for (const center of topicCenters) {
      const results = index.search(embeddings[candidate.idx], topicCenters.length + 1)
      for (let j = 0; j < results.count; j++) {
        if (results.keys[j] === center.idx && results.distances[j] < 0.3) {
          tooSimilar = true
          break
        }
      }
      if (tooSimilar) break
    }
    
    if (!tooSimilar) {
      topicCenters.push(candidate)
      usedIndices.add(candidate.idx)
    }
  }
  
  // Step 3: Build index of topic centers and assign all statements
  const topicIndex = new Index({ dimensions: dims, metric: 'cos' })
  topicCenters.forEach((center, topicId) => {
    topicIndex.add(topicId, embeddings[center.idx])
  })
  
  const topics = topicCenters.map((center, id) => ({
    id,
    centerStatement: center.statement,
    centerIdx: center.idx,
    members: []
  }))
  
  // Assign each statement to its nearest topic
  for (let i = 0; i < statements.length; i++) {
    const result = topicIndex.search(embeddings[i], 1)
    const topicId = result.keys[0]
    const distance = result.distances[0]
    
    topics[topicId].members.push({
      idx: i,
      text: statements[i],
      distance
    })
  }
  
  // Sort members within each topic by distance (closest first)
  for (const topic of topics) {
    topic.members.sort((a, b) => a.distance - b.distance)
  }
  
  // Sort topics by size (largest first)
  topics.sort((a, b) => b.members.length - a.members.length)
  
  // Cleanup
  topicIndex.free()
  index.free()
  
  return topics
}

// =============================================================================
// Topic Labeling using Vector Similarity
// =============================================================================

// Candidate labels to match against topic centroids
// These should be phrases that produce meaningful embeddings
// With real embeddings (OpenAI, etc.), you can use any descriptive labels
const candidateLabels = [
  'stock market economy inflation GDP growth unemployment rate consumer spending bond housing economic',
  'climate temperature renewable energy carbon emissions weather solar ocean ice environment warming',
  'AI tech startup chip cloud cyber smartphone silicon computing software model open source',
  'vaccine health medical drug cancer treatment disease exercise sleep cognitive telemedicine healthcare',
  'championship player team olympic playoff stadium coach rookie season game scoring contract injury'
]

// Human-readable names for display
const labelNames = [
  'Economy & Finance',
  'Climate & Environment',
  'Technology & AI',
  'Health & Medicine',
  'Sports & Athletics'
]

function labelTopics(topics, embeddings, statements) {
  const dims = embeddings[0].length
  
  // Build an index of candidate label embeddings
  const labelIndex = new Index({ dimensions: dims, metric: 'cos' })
  const labelEmbeddings = candidateLabels.map(label => generateEmbedding(label))
  
  labelEmbeddings.forEach((emb, i) => labelIndex.add(i, emb))
  
  // For each topic, compute its centroid and find the closest label
  for (const topic of topics) {
    // Compute centroid as average of all member embeddings
    const centroid = new Float32Array(dims)
    
    for (const member of topic.members) {
      const memberEmb = embeddings[member.idx]
      for (let d = 0; d < dims; d++) {
        centroid[d] += memberEmb[d]
      }
    }
    
    // Normalize centroid
    let norm = 0
    for (let d = 0; d < dims; d++) {
      centroid[d] /= topic.members.length
      norm += centroid[d] * centroid[d]
    }
    norm = Math.sqrt(norm)
    for (let d = 0; d < dims; d++) centroid[d] /= norm
    
    // Search for closest label
    const result = labelIndex.search(centroid, 1)
    topic.label = labelNames[result.keys[0]]
    topic.labelConfidence = (1 - result.distances[0]).toFixed(2)
  }
  
  labelIndex.free()
}

// =============================================================================
// Main
// =============================================================================

console.log('='.repeat(70))
console.log('Topic Extraction from Statements using USearch')
console.log('='.repeat(70))
console.log()

console.log(`Dataset: ${statements.length} statements\n`)

// Generate embeddings for all statements
console.log('Generating embeddings...')
const embeddings = statements.map(s => generateEmbedding(s))

// Extract topics
console.log('Extracting topics...\n')
const topics = extractTopics(statements, embeddings, 5)

// Label topics using vector similarity against candidate labels
labelTopics(topics, embeddings, statements)

// Display results
console.log('='.repeat(70))
console.log('DISCOVERED TOPICS (sorted by frequency)')
console.log('='.repeat(70))
console.log()

topics.forEach((topic, rank) => {
  const pct = ((topic.members.length / statements.length) * 100).toFixed(0)
  
  console.log(`┌${'─'.repeat(68)}┐`)
  console.log(`│ ${topic.label} (${topic.labelConfidence} confidence)`.padEnd(69) + '│')
  console.log(`│ ${topic.members.length} statements (${pct}% of dataset)`.padEnd(69) + '│')
  console.log(`├${'─'.repeat(68)}┤`)
  console.log(`│ Statements:`.padEnd(69) + '│')
  
  topic.members.slice(0, 5).forEach((member, i) => {
    const truncated = member.text.length > 55 
      ? member.text.slice(0, 52) + '...'
      : member.text
    console.log(`│   ${i + 1}. "${truncated}"`.padEnd(69) + '│')
  })
  
  if (topic.members.length > 5) {
    console.log(`│   ... and ${topic.members.length - 5} more`.padEnd(69) + '│')
  }
  
  console.log(`└${'─'.repeat(68)}┘`)
  console.log()
})

// Summary
console.log('='.repeat(70))
console.log('SUMMARY')
console.log('='.repeat(70))
console.log()
console.log('Topic Distribution:')
topics.forEach((topic) => {
  const bar = '█'.repeat(Math.round(topic.members.length / 2))
  const shortLabel = topic.label.split(' & ')[0].padEnd(12)
  console.log(`  ${shortLabel}: ${bar} ${topic.members.length}`)
})
console.log()
console.log('To use with real embeddings, replace generateEmbedding() with:')
console.log('  - OpenAI text-embedding-3-small')
console.log('  - Cohere embed-english-v3.0')
console.log('  - Local model via transformers.js or similar')
console.log()

