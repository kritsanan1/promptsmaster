
import { supabase } from './supabase'
import { RealTimeMetrics } from './realTimeService'

export interface AnalyticsData {
  promptCount: number
  totalTokenUsage: number
  averageResponseTime: number
  averageAccuracy: number
  averageEffectiveness: number
  topPerformingPrompts: Array<{
    id: string
    text: string
    score: number
    usage: number
  }>
  modelPerformance: Array<{
    model: string
    avgResponseTime: number
    avgAccuracy: number
    usage: number
  }>
  sentimentTrends: Array<{
    date: string
    positive: number
    negative: number
    neutral: number
  }>
  dailyUsage: Array<{
    date: string
    count: number
    tokens: number
  }>
}

export interface ReportConfig {
  dateRange: {
    start: Date
    end: Date
  }
  includeMetrics: boolean
  includeSentiment: boolean
  includeModels: boolean
  includePrompts: boolean
  format: 'json' | 'csv' | 'pdf'
}

class AnalyticsService {
  async getUserAnalytics(userId: string, timeRange: '1d' | '7d' | '30d' | '90d' = '30d'): Promise<AnalyticsData> {
    try {
      const endDate = new Date()
      const startDate = new Date()
      
      const timeRanges = {
        '1d': 1,
        '7d': 7,
        '30d': 30,
        '90d': 90
      }
      
      startDate.setDate(endDate.getDate() - timeRanges[timeRange])

      // Fetch user prompts
      const { data: prompts, error: promptsError } = await supabase
        .from('prompts')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      if (promptsError) throw promptsError

      // Fetch real-time metrics
      const { data: metrics, error: metricsError } = await supabase
        .from('real_time_metrics')
        .select('*')
        .gte('timestamp', startDate.toISOString())
        .lte('timestamp', endDate.toISOString())

      if (metricsError) throw metricsError

      return this.processAnalyticsData(prompts || [], metrics || [])
    } catch (error) {
      console.error('Error fetching analytics:', error)
      return this.getEmptyAnalytics()
    }
  }

  private processAnalyticsData(prompts: any[], metrics: RealTimeMetrics[]): AnalyticsData {
    // Process prompts
    const totalTokenUsage = prompts.reduce((sum, p) => sum + (p.performance_metrics?.token_usage || 0), 0)
    const averageResponseTime = prompts.length > 0 
      ? prompts.reduce((sum, p) => sum + (p.performance_metrics?.latency || 0), 0) / prompts.length 
      : 0
    const averageAccuracy = prompts.length > 0 
      ? prompts.reduce((sum, p) => sum + (p.performance_metrics?.response_quality || 0), 0) / prompts.length 
      : 0
    const averageEffectiveness = prompts.length > 0 
      ? prompts.reduce((sum, p) => sum + (p.performance_metrics?.effectiveness_score || 0), 0) / prompts.length 
      : 0

    // Top performing prompts
    const topPerformingPrompts = prompts
      .map(p => ({
        id: p.id,
        text: p.text.substring(0, 100) + (p.text.length > 100 ? '...' : ''),
        score: (p.performance_metrics?.effectiveness_score || 0) * 100,
        usage: p.usage_data?.total_uses || 1
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)

    // Model performance from metrics
    const modelStats = new Map<string, { totalResponseTime: number; totalAccuracy: number; count: number }>()
    
    metrics.forEach(m => {
      if (!modelStats.has(m.ai_model)) {
        modelStats.set(m.ai_model, { totalResponseTime: 0, totalAccuracy: 0, count: 0 })
      }
      const stats = modelStats.get(m.ai_model)!
      stats.totalResponseTime += m.metrics?.responseTime || 0
      stats.totalAccuracy += m.metrics?.accuracy || 0
      stats.count++
    })

    const modelPerformance = Array.from(modelStats.entries()).map(([model, stats]) => ({
      model,
      avgResponseTime: Math.round(stats.totalResponseTime / stats.count),
      avgAccuracy: Math.round((stats.totalAccuracy / stats.count) * 100) / 100,
      usage: stats.count
    }))

    // Sentiment trends (group by day)
    const sentimentByDay = new Map<string, { positive: number; negative: number; neutral: number; count: number }>()
    
    prompts.forEach(p => {
      const date = new Date(p.created_at).toISOString().split('T')[0]
      if (!sentimentByDay.has(date)) {
        sentimentByDay.set(date, { positive: 0, negative: 0, neutral: 0, count: 0 })
      }
      const sentiment = sentimentByDay.get(date)!
      sentiment.positive += p.sentiment_scores?.positive || 0
      sentiment.negative += p.sentiment_scores?.negative || 0
      sentiment.neutral += p.sentiment_scores?.neutral || 0
      sentiment.count++
    })

    const sentimentTrends = Array.from(sentimentByDay.entries())
      .map(([date, sentiment]) => ({
        date,
        positive: Math.round((sentiment.positive / sentiment.count) * 100) / 100,
        negative: Math.round((sentiment.negative / sentiment.count) * 100) / 100,
        neutral: Math.round((sentiment.neutral / sentiment.count) * 100) / 100
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    // Daily usage
    const usageByDay = new Map<string, { count: number; tokens: number }>()
    
    prompts.forEach(p => {
      const date = new Date(p.created_at).toISOString().split('T')[0]
      if (!usageByDay.has(date)) {
        usageByDay.set(date, { count: 0, tokens: 0 })
      }
      const usage = usageByDay.get(date)!
      usage.count++
      usage.tokens += p.performance_metrics?.token_usage || 0
    })

    const dailyUsage = Array.from(usageByDay.entries())
      .map(([date, usage]) => ({ date, count: usage.count, tokens: usage.tokens }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return {
      promptCount: prompts.length,
      totalTokenUsage,
      averageResponseTime: Math.round(averageResponseTime),
      averageAccuracy: Math.round(averageAccuracy * 100) / 100,
      averageEffectiveness: Math.round(averageEffectiveness * 100) / 100,
      topPerformingPrompts,
      modelPerformance,
      sentimentTrends,
      dailyUsage
    }
  }

  private getEmptyAnalytics(): AnalyticsData {
    return {
      promptCount: 0,
      totalTokenUsage: 0,
      averageResponseTime: 0,
      averageAccuracy: 0,
      averageEffectiveness: 0,
      topPerformingPrompts: [],
      modelPerformance: [],
      sentimentTrends: [],
      dailyUsage: []
    }
  }

  async generateReport(userId: string, config: ReportConfig): Promise<string> {
    try {
      const analytics = await this.getUserAnalytics(userId, '30d')
      
      switch (config.format) {
        case 'json':
          return JSON.stringify(analytics, null, 2)
        
        case 'csv':
          return this.generateCSV(analytics, config)
        
        case 'pdf':
          return this.generatePDFData(analytics, config)
        
        default:
          return JSON.stringify(analytics, null, 2)
      }
    } catch (error) {
      console.error('Error generating report:', error)
      throw new Error('Failed to generate report')
    }
  }

  private generateCSV(analytics: AnalyticsData, config: ReportConfig): string {
    let csv = 'AI Performance Analytics Report\n\n'
    
    if (config.includeMetrics) {
      csv += 'Overall Metrics\n'
      csv += 'Metric,Value\n'
      csv += `Total Prompts,${analytics.promptCount}\n`
      csv += `Total Token Usage,${analytics.totalTokenUsage}\n`
      csv += `Average Response Time,${analytics.averageResponseTime}ms\n`
      csv += `Average Accuracy,${(analytics.averageAccuracy * 100).toFixed(1)}%\n`
      csv += `Average Effectiveness,${(analytics.averageEffectiveness * 100).toFixed(1)}%\n\n`
    }

    if (config.includePrompts) {
      csv += 'Top Performing Prompts\n'
      csv += 'Prompt,Score,Usage\n'
      analytics.topPerformingPrompts.forEach(prompt => {
        csv += `"${prompt.text}",${prompt.score.toFixed(1)}%,${prompt.usage}\n`
      })
      csv += '\n'
    }

    if (config.includeModels) {
      csv += 'Model Performance\n'
      csv += 'Model,Avg Response Time (ms),Avg Accuracy,Usage\n'
      analytics.modelPerformance.forEach(model => {
        csv += `${model.model},${model.avgResponseTime},${(model.avgAccuracy * 100).toFixed(1)}%,${model.usage}\n`
      })
      csv += '\n'
    }

    if (config.includeSentiment) {
      csv += 'Daily Sentiment Trends\n'
      csv += 'Date,Positive,Negative,Neutral\n'
      analytics.sentimentTrends.forEach(trend => {
        csv += `${trend.date},${(trend.positive * 100).toFixed(1)}%,${(trend.negative * 100).toFixed(1)}%,${(trend.neutral * 100).toFixed(1)}%\n`
      })
    }

    return csv
  }

  private generatePDFData(analytics: AnalyticsData, config: ReportConfig): string {
    // Return structured data that can be used to generate a PDF
    // In a real implementation, you might use libraries like jsPDF or Puppeteer
    return JSON.stringify({
      title: 'AI Performance Analytics Report',
      generatedAt: new Date().toISOString(),
      data: analytics,
      config
    }, null, 2)
  }

  async exportData(userId: string, format: 'json' | 'csv' = 'json'): Promise<{ data: string; filename: string; mimeType: string }> {
    const analytics = await this.getUserAnalytics(userId)
    const timestamp = new Date().toISOString().split('T')[0]
    
    const config: ReportConfig = {
      dateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date()
      },
      includeMetrics: true,
      includeSentiment: true,
      includeModels: true,
      includePrompts: true,
      format
    }

    const data = await this.generateReport(userId, config)
    
    return {
      data,
      filename: `ai-analytics-${timestamp}.${format}`,
      mimeType: format === 'csv' ? 'text/csv' : 'application/json'
    }
  }
}

export const analyticsService = new AnalyticsService()
