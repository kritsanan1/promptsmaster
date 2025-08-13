
import { describe, it, expect } from 'vitest'
import { analyzeSentiment, generateMockSentimentTrends } from '../sentimentAnalysis'

describe('sentimentAnalysis', () => {
  describe('analyzeSentiment', () => {
    it('analyzes positive sentiment correctly', () => {
      const text = 'This is great and amazing work'
      const result = analyzeSentiment(text)
      
      expect(result.positive).toBeGreaterThan(0)
      expect(result.compound).toBeGreaterThan(0)
    })

    it('analyzes negative sentiment correctly', () => {
      const text = 'This is terrible and awful work'
      const result = analyzeSentiment(text)
      
      expect(result.negative).toBeGreaterThan(0)
      expect(result.compound).toBeLessThan(0)
    })

    it('analyzes neutral sentiment correctly', () => {
      const text = 'This is some text without sentiment'
      const result = analyzeSentiment(text)
      
      expect(result.neutral).toBeGreaterThan(0)
      expect(Math.abs(result.compound)).toBeLessThan(0.1)
    })

    it('returns scores between 0 and 1', () => {
      const text = 'Sample text for testing'
      const result = analyzeSentiment(text)
      
      expect(result.positive).toBeGreaterThanOrEqual(0)
      expect(result.positive).toBeLessThanOrEqual(1)
      expect(result.negative).toBeGreaterThanOrEqual(0)
      expect(result.negative).toBeLessThanOrEqual(1)
      expect(result.neutral).toBeGreaterThanOrEqual(0)
      expect(result.neutral).toBeLessThanOrEqual(1)
    })

    it('handles empty text', () => {
      const result = analyzeSentiment('')
      
      expect(result.positive).toBe(0)
      expect(result.negative).toBe(0)
      expect(result.neutral).toBe(1)
      expect(result.compound).toBe(0)
    })
  })

  describe('generateMockSentimentTrends', () => {
    it('generates correct number of trends', () => {
      const trends = generateMockSentimentTrends(7)
      expect(trends).toHaveLength(7)
    })

    it('generates trends with valid date format', () => {
      const trends = generateMockSentimentTrends(5)
      
      trends.forEach(trend => {
        expect(trend.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      })
    })

    it('generates trends with valid sentiment scores', () => {
      const trends = generateMockSentimentTrends(5)
      
      trends.forEach(trend => {
        expect(trend.sentiment.positive).toBeGreaterThanOrEqual(0)
        expect(trend.sentiment.positive).toBeLessThanOrEqual(1)
        expect(trend.sentiment.negative).toBeGreaterThanOrEqual(0)
        expect(trend.sentiment.negative).toBeLessThanOrEqual(1)
        expect(trend.sentiment.neutral).toBeGreaterThanOrEqual(0)
        expect(trend.sentiment.neutral).toBeLessThanOrEqual(1)
      })
    })
  })
})
