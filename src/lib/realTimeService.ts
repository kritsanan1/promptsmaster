import { supabase } from './supabase'
import { PerformanceMetrics, UsageData } from './metricsService'
import { SentimentScore } from './sentimentAnalysis'

export interface RealTimeMetrics {
  id: string
  timestamp: string
  metrics: PerformanceMetrics
  usage: UsageData
  sentiment: SentimentScore
  ai_model: string
  prompt_id?: string
}

export class RealTimeAnalyticsService {
  private subscribers: Map<string, (data: RealTimeMetrics) => void> = new Map()
  private channels: Map<string, any> = new Map()
  private isConnected: boolean = false
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectDelay: number = 1000

  constructor() {
    this.initialize();
  }

  private initialize() {
    try {
      // Supabase real-time subscriptions are automatically managed by the Supabase client
      // We don't need to explicitly manage a 'connection' state for the Supabase client itself
      // However, we can track if our *own* service is ready to process subscriptions.
      // For this example, we'll assume initialization is successful if no immediate error occurs.
      // In a real-world scenario, you might want to check Supabase connection status if available.
      this.isConnected = true;
      this.reconnectAttempts = 0; // Reset on successful initialization
      console.log('RealTimeAnalyticsService initialized.');
    } catch (error) {
      console.error('Error initializing real-time service:', error);
      this.handleConnectionError();
    }
  }

  private handleConnectionError() {
    this.isConnected = false;
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      setTimeout(() => {
        this.initialize();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnect attempts reached. Real-time service may be unavailable.');
    }
  }

  // Subscribe to real-time metrics updates
  subscribeToMetrics(callback: (data: RealTimeMetrics) => void): string {
    if (!this.isConnected) {
      console.warn('Cannot subscribe: Real-time service is not connected.');
      // Optionally, queue the subscription or return an error indicator
      return '';
    }

    const subscriptionId = Math.random().toString(36).substr(2, 9);
    this.subscribers.set(subscriptionId, callback);

    // Create Supabase real-time subscription
    const channel = supabase
      .channel(`metrics_updates_${subscriptionId}`) // Unique channel name per subscription
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'real_time_metrics'
        },
        (payload) => {
          try {
            const data = payload.new as RealTimeMetrics;
            callback(data);
          } catch (error) {
            console.error('Error processing real-time payload:', error);
            // Decide if you want to unsubscribe or just log and continue
          }
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          console.error(`Supabase channel error for subscription ID: ${subscriptionId}`);
          this.handleConnectionError(); // Treat channel errors as connection issues
        } else if (status === 'SUBSCRIBED') {
          console.log(`Successfully subscribed to Supabase channel for ID: ${subscriptionId}`);
        }
      });

    this.channels.set(subscriptionId, channel);

    // Start mock data stream for demo purposes
    this.startMockDataStream(subscriptionId, callback);

    return subscriptionId;
  }

  // Unsubscribe from real-time updates
  unsubscribe(subscriptionId: string): void {
    this.subscribers.delete(subscriptionId);

    const channel = this.channels.get(subscriptionId);
    if (channel) {
      try {
        supabase.removeChannel(channel);
        this.channels.delete(subscriptionId);
        console.log(`Unsubscribed from channel: ${subscriptionId}`);
      } catch (error) {
        console.error(`Error removing Supabase channel for ${subscriptionId}:`, error);
      }
    }
  }

  // Start mock data stream for demonstration
  private startMockDataStream(subscriptionId: string, callback: (data: RealTimeMetrics) => void): void {
    const interval = setInterval(() => {
      if (!this.subscribers.has(subscriptionId)) {
        clearInterval(interval);
        return;
      }

      // Check connection before sending mock data
      if (!this.isConnected) {
        console.warn('Skipping mock data stream: Real-time service is not connected.');
        return;
      }

      const mockData: RealTimeMetrics = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        metrics: {
          tokenUsage: Math.floor(Math.random() * 1000) + 100,
          responseTime: Math.floor(Math.random() * 500) + 50,
          accuracy: Math.round((0.8 + Math.random() * 0.19) * 100) / 100,
          effectiveness: Math.round((0.75 + Math.random() * 0.24) * 100) / 100,
          errorRate: Math.round(Math.random() * 0.05 * 100) / 100
        },
        usage: {
          totalRequests: Math.floor(Math.random() * 10000) + 1000,
          dailyRequests: Math.floor(Math.random() * 200) + 50,
          averageTokens: Math.floor(Math.random() * 100) + 20,
          peakUsageTime: `${Math.floor(Math.random() * 12) + 1}:00 ${Math.random() > 0.5 ? 'AM' : 'PM'}`
        },
        sentiment: {
          positive: Math.round((0.3 + Math.random() * 0.4) * 100) / 100,
          negative: Math.round((0.1 + Math.random() * 0.3) * 100) / 100,
          neutral: Math.round((0.2 + Math.random() * 0.4) * 100) / 100,
          compound: Math.round((Math.random() * 0.8 - 0.4) * 100) / 100
        },
        ai_model: ['GPT-4', 'Claude-3', 'Gemini Pro', 'LLaMA-2', 'PaLM'][Math.floor(Math.random() * 5)]
      };

      callback(mockData);
    }, 5000); // Update every 5 seconds
  }

  // Send metrics to the real-time system
  async publishMetrics(data: Omit<RealTimeMetrics, 'id' | 'timestamp'>): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.isConnected) {
        throw new Error('Real-time service is not connected.');
      }
      const { error } = await supabase
        .from('real_time_metrics')
        .insert([{
          ...data,
          timestamp: new Date().toISOString()
        }]);

      if (error) {
        throw error;
      }
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      console.error('Error publishing metrics:', errorMessage);
      // Consider implementing a retry mechanism for publish operations if desired
      return { success: false, error: errorMessage };
    }
  }

  // Get historical metrics data
  async getHistoricalMetrics(timeRange: '1h' | '24h' | '7d' | '30d' = '24h'): Promise<RealTimeMetrics[]> {
    if (!this.isConnected) {
      console.warn('Cannot fetch historical metrics: Real-time service is not connected.');
      return [];
    }
    try {
      const now = new Date();
      const timeRanges: Record<string, number> = {
        '1h': 1 * 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };

      const startTime = new Date(now.getTime() - timeRanges[timeRange]).toISOString();

      const { data, error } = await supabase
        .from('real_time_metrics')
        .select('*')
        .gte('timestamp', startTime)
        .order('timestamp', { ascending: true });

      if (error) {
        throw error;
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching historical metrics:', error);
      return [];
    }
  }

  // Get aggregated metrics for a time period
  async getAggregatedMetrics(timeRange: '1h' | '24h' | '7d' | '30d' = '24h'): Promise<{
    averageResponseTime: number
    totalRequests: number
    averageAccuracy: number
    totalTokenUsage: number
    errorRate: number
  }> {
    if (!this.isConnected) {
      console.warn('Cannot get aggregated metrics: Real-time service is not connected.');
      return {
        averageResponseTime: 0,
        totalRequests: 0,
        averageAccuracy: 0,
        totalTokenUsage: 0,
        errorRate: 0
      };
    }
    try {
      const data = await this.getHistoricalMetrics(timeRange);

      if (data.length === 0) {
        return {
          averageResponseTime: 0,
          totalRequests: 0,
          averageAccuracy: 0,
          totalTokenUsage: 0,
          errorRate: 0
        };
      }

      const totalRequests = data.reduce((sum, item) => sum + (item.usage?.totalRequests || 0), 0);
      const averageResponseTime = data.reduce((sum, item) => sum + (item.metrics?.responseTime || 0), 0) / data.length;
      const averageAccuracy = data.reduce((sum, item) => sum + (item.metrics?.accuracy || 0), 0) / data.length;
      const totalTokenUsage = data.reduce((sum, item) => sum + (item.metrics?.tokenUsage || 0), 0);
      const errorRate = data.reduce((sum, item) => sum + (item.metrics?.errorRate || 0), 0) / data.length;

      return {
        averageResponseTime: Math.round(averageResponseTime),
        totalRequests,
        averageAccuracy: Math.round(averageAccuracy * 100) / 100,
        totalTokenUsage,
        errorRate: Math.round(errorRate * 100) / 100
      };
    } catch (error) {
      console.error('Error calculating aggregated metrics:', error);
      return {
        averageResponseTime: 0,
        totalRequests: 0,
        averageAccuracy: 0,
        totalTokenUsage: 0,
        errorRate: 0
      };
    }
  }
}

export const realTimeService = new RealTimeAnalyticsService();