export interface PerformanceMetrics {
  tokenUsage: number
  responseTime: number
  accuracy: number
  effectiveness: number
  errorRate: number
}

export interface UsageData {
  totalRequests: number
  dailyRequests: number
  averageTokens: number
  peakUsageTime: string
}

export function generateMockMetrics(): PerformanceMetrics {
  return {
    tokenUsage: Math.floor(Math.random() * 500) + 50,
    responseTime: Math.floor(Math.random() * 1000) + 100,
    accuracy: Math.round((0.7 + Math.random() * 0.29) * 100) / 100,
    effectiveness: Math.round((0.75 + Math.random() * 0.24) * 100) / 100,
    errorRate: Math.round(Math.random() * 0.05 * 100) / 100
  }
}

export function calculatePromptComplexity(prompt: string): {
  complexity: 'Simple' | 'Moderate' | 'Complex' | 'Very Complex'
  score: number
  factors: string[]
} {
  const factors = []
  let score = 0

  // Length factor
  if (prompt.length > 500) {
    factors.push('Long prompt length')
    score += 2
  } else if (prompt.length > 200) {
    factors.push('Moderate prompt length')
    score += 1
  }

  // Question count
  const questionCount = (prompt.match(/\?/g) || []).length
  if (questionCount > 3) {
    factors.push('Multiple questions')
    score += 2
  } else if (questionCount > 1) {
    factors.push('Several questions')
    score += 1
  }

  // Technical terms
  const technicalTerms = ['API', 'algorithm', 'function', 'variable', 'database', 'framework']
  const techTermCount = technicalTerms.filter(term => 
    prompt.toLowerCase().includes(term.toLowerCase())
  ).length

  if (techTermCount > 3) {
    factors.push('High technical complexity')
    score += 2
  } else if (techTermCount > 0) {
    factors.push('Technical terminology')
    score += 1
  }

  // Context switching
  const contextMarkers = ['however', 'but', 'on the other hand', 'alternatively']
  const contextSwitches = contextMarkers.filter(marker => 
    prompt.toLowerCase().includes(marker)
  ).length

  if (contextSwitches > 0) {
    factors.push('Context switching')
    score += contextSwitches
  }

  let complexity: 'Simple' | 'Moderate' | 'Complex' | 'Very Complex' = 'Simple'
  if (score >= 6) complexity = 'Very Complex'
  else if (score >= 4) complexity = 'Complex' 
  else if (score >= 2) complexity = 'Moderate'

  return { complexity, score, factors }
}

export function estimateTokenUsage(text: string): {
  estimated: number
  words: number
  characters: number
} {
  const words = text.trim().split(/\s+/).length
  const characters = text.length
  const estimated = Math.ceil(characters / 4) // Rough estimation: 1 token ≈ 4 characters

  return { estimated, words, characters }
}

export function generateMockUsageData(): UsageData {
  return {
    totalRequests: Math.floor(Math.random() * 10000) + 1000,
    dailyRequests: Math.floor(Math.random() * 200) + 50,
    averageTokens: Math.floor(Math.random() * 100) + 20,
    peakUsageTime: `${Math.floor(Math.random() * 12) + 1}:00 ${Math.random() > 0.5 ? 'AM' : 'PM'}`
  }
}

export function generateTimeSeriesData(days: number = 7) {
  const data = []
  const today = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    data.push({
      date: date.toLocaleDateString(),
      requests: Math.floor(Math.random() * 200) + 50,
      tokens: Math.floor(Math.random() * 5000) + 1000,
      responseTime: Math.floor(Math.random() * 200) + 100,
      accuracy: Math.round((0.8 + Math.random() * 0.19) * 100)
    })
  }

  return data
}