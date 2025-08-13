
import { rest } from 'msw'

export const handlers = [
  // Mock Supabase endpoints
  rest.get('*/rest/v1/users*', (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'free',
          created_at: new Date().toISOString(),
        },
      ])
    )
  }),

  rest.get('*/rest/v1/prompts*', (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: '1',
          text: 'Test prompt',
          performance_metrics: {
            token_usage: 100,
            response_quality: 0.8,
            effectiveness_score: 0.9,
            latency: 200,
          },
          sentiment_scores: {
            positive: 0.7,
            negative: 0.1,
            neutral: 0.2,
            compound: 0.6,
          },
          usage_data: {
            total_uses: 5,
            success_rate: 0.9,
            last_used: new Date().toISOString(),
          },
          created_at: new Date().toISOString(),
          user_id: '1',
        },
      ])
    )
  }),

  rest.get('*/rest/v1/ai_models*', (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: '1',
          name: 'GPT-4',
          compatibility_data: {
            prompt_types: ['coding', 'creative'],
            effectiveness_rating: 4.8,
          },
          created_at: new Date().toISOString(),
        },
      ])
    )
  }),
]
