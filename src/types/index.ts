export interface User {
  id: string
  name: string
  email: string
  role: 'free' | 'premium' | 'admin'
  team_id?: string
  created_at: string
}

export interface PerformanceMetrics {
  token_usage: number
  response_quality: number
  effectiveness_score: number
  latency: number
  responseTime?: number
  accuracy?: number
  effectiveness?: number
  errorRate?: number
}

export interface SentimentScores {
  positive: number
  negative: number
  neutral: number
  compound: number
}

export interface UsageData {
  total_uses: number
  success_rate: number
  last_used: string
  totalUsages?: number
  averageResponseTime?: number
}

export interface Prompt {
  id: string
  text: string
  performance_metrics: PerformanceMetrics
  sentiment_scores: SentimentScores
  usage_data: UsageData
  created_at: string
  updated_at: string
  user_id: string
}

export interface CompatibilityData {
  prompt_types: string[]
  effectiveness_rating: number
  supported_features: string[]
  limitations: string[]
}

export interface AIModel {
  id: string
  name: string
  compatibility_data: CompatibilityData
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  name: string
  members: string[]
  created_at: string
}

export interface RealTimeMetrics {
  id: string
  timestamp: string
  metrics: PerformanceMetrics
  usage: {
    totalRequests: number
    dailyRequests: number
    averageTokens: number
    peakUsageTime: string
  }
  sentiment: SentimentScores
  ai_model: string
  prompt_id?: string
  created_at: string
}

export interface SystemSettings {
  id: string
  real_time_updates: boolean
  data_retention_days: number
  max_concurrent_users: number
  api_rate_limit: number
  email_notifications: boolean
  system_maintenance_mode: boolean
  backup_frequency: string
  theme: string
  language: string
  updated_at: string
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

export interface TestResult {
  id: string
  prompt: string
  aiModel: string
  response: string
  metrics: {
    responseTime: number
    tokenUsage: number
    accuracy: number
    effectiveness: number
  }
  sentiment: SentimentScores
  timestamp: string
}

export interface DashboardWidget {
  id: string
  type: 'metrics' | 'sentiment' | 'compatibility' | 'usage'
  title: string
  position: { x: number; y: number; w: number; h: number }
  config?: any
}