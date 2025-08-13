
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { supabase } from '../supabase'
import { analyticsService } from '../analyticsService'

// Mock Supabase for integration testing
vi.mock('../supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          gte: vi.fn(() => ({
            lte: vi.fn(() => Promise.resolve({ 
              data: [
                {
                  id: '1',
                  text: 'Test prompt',
                  performance_metrics: {
                    token_usage: 100,
                    response_quality: 0.8,
                    effectiveness_score: 0.9,
                    latency: 200
                  },
                  sentiment_scores: {
                    positive: 0.7,
                    negative: 0.1,
                    neutral: 0.2,
                    compound: 0.6
                  },
                  created_at: '2024-01-01T00:00:00Z',
                  user_id: 'user1'
                }
              ], 
              error: null 
            })),
          })),
        })),
      })),
      insert: vi.fn(() => Promise.resolve({ data: {}, error: null })),
    })),
  },
}))

describe('Supabase Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches user analytics data', async () => {
    const result = await analyticsService.getUserAnalytics('user1', '30d')
    
    expect(result).toBeDefined()
    expect(result.promptCount).toBe(1)
    expect(result.totalTokenUsage).toBe(100)
    expect(result.averageResponseTime).toBe(200)
  })

  it('handles database errors gracefully', async () => {
    // Mock error scenario
    vi.mocked(supabase.from).mockReturnValue({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          gte: vi.fn(() => ({
            lte: vi.fn(() => Promise.resolve({ 
              data: null, 
              error: { message: 'Database error' } 
            })),
          })),
        })),
      })),
    } as any)
    
    const result = await analyticsService.getUserAnalytics('user1', '30d')
    
    expect(result.promptCount).toBe(0)
    expect(result.totalTokenUsage).toBe(0)
  })

  it('generates CSV export correctly', async () => {
    const config = {
      dateRange: {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31')
      },
      includeMetrics: true,
      includeSentiment: true,
      includeModels: true,
      includePrompts: true,
      format: 'csv' as const
    }

    const report = await analyticsService.generateReport('user1', config)
    
    expect(report).toContain('Overall Metrics')
    expect(report).toContain('Total Prompts,1')
    expect(report).toContain('Total Token Usage,100')
  })
})
