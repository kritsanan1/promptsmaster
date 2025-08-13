
export interface SentimentScore {
  positive: number
  negative: number
  neutral: number
  compound: number
}

export interface SentimentTrend {
  date: string
  sentiment: SentimentScore
}

// Simple sentiment analysis using keyword-based approach
// In production, this would use a proper ML library
export function analyzeSentiment(text: string): SentimentScore {
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'perfect', 'love', 'like', 'happy', 'pleased', 'satisfied', 'impressive', 'outstanding']
  const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'hate', 'dislike', 'sad', 'angry', 'frustrated', 'disappointed', 'poor', 'worst', 'useless', 'broken', 'failed']
  
  const words = text.toLowerCase().split(/\s+/)
  let positiveCount = 0
  let negativeCount = 0
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveCount++
    if (negativeWords.includes(word)) negativeCount++
  })
  
  const totalWords = words.length
  const positive = totalWords > 0 ? positiveCount / totalWords : 0
  const negative = totalWords > 0 ? negativeCount / totalWords : 0
  const neutral = Math.max(0, 1 - positive - negative)
  const compound = positive - negative
  
  return {
    positive: Math.round(positive * 100) / 100,
    negative: Math.round(negative * 100) / 100,
    neutral: Math.round(neutral * 100) / 100,
    compound: Math.round(compound * 100) / 100
  }
}

export function generateMockSentimentTrends(days: number = 30): SentimentTrend[] {
  const trends: SentimentTrend[] = []
  const today = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    const basePositive = 0.3 + Math.random() * 0.4
    const baseNegative = 0.1 + Math.random() * 0.3
    const neutral = Math.max(0, 1 - basePositive - baseNegative)
    
    trends.push({
      date: date.toISOString().split('T')[0],
      sentiment: {
        positive: Math.round(basePositive * 100) / 100,
        negative: Math.round(baseNegative * 100) / 100,
        neutral: Math.round(neutral * 100) / 100,
        compound: Math.round((basePositive - baseNegative) * 100) / 100
      }
    })
  }
  
  return trends
}
