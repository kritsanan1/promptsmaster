
import { User } from '@supabase/supabase-js';

interface ErrorContext {
  user?: User;
  page?: string;
  action?: string;
  metadata?: Record<string, any>;
}

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface UsageEvent {
  event: string;
  properties?: Record<string, any>;
  user?: User;
  timestamp: number;
}

class MonitoringService {
  private sentryEnabled = false;
  private analyticsEnabled = false;
  private environment = import.meta.env.VITE_ENVIRONMENT || 'development';
  private apiUrl = import.meta.env.VITE_API_URL;

  constructor() {
    this.init();
  }

  private async init() {
    // Initialize Sentry for error tracking
    if (import.meta.env.VITE_SENTRY_DSN && typeof window !== 'undefined') {
      try {
        // Dynamic import for Sentry to avoid build issues
        const { init, captureException, setUser, setContext } = await import('@sentry/browser');
        
        init({
          dsn: import.meta.env.VITE_SENTRY_DSN,
          environment: this.environment,
          tracesSampleRate: this.environment === 'production' ? 0.1 : 1.0,
          integrations: [
            // Add browser integrations
          ],
        });
        
        this.sentryEnabled = true;
        console.log('Sentry initialized successfully');
      } catch (error) {
        console.warn('Sentry initialization failed:', error);
      }
    }

    // Initialize Google Analytics
    if (import.meta.env.VITE_GOOGLE_ANALYTICS_ID && typeof window !== 'undefined') {
      try {
        // Load GA4 script
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${import.meta.env.VITE_GOOGLE_ANALYTICS_ID}`;
        document.head.appendChild(script);

        // Initialize gtag
        (window as any).dataLayer = (window as any).dataLayer || [];
        const gtag = (...args: any[]) => {
          (window as any).dataLayer.push(args);
        };
        (window as any).gtag = gtag;

        gtag('js', new Date());
        gtag('config', import.meta.env.VITE_GOOGLE_ANALYTICS_ID);

        this.analyticsEnabled = true;
        console.log('Google Analytics initialized successfully');
      } catch (error) {
        console.warn('Google Analytics initialization failed:', error);
      }
    }
  }

  // Error tracking
  captureError(error: Error, context?: ErrorContext) {
    console.error('Application Error:', error, context);

    if (this.sentryEnabled) {
      try {
        import('@sentry/browser').then(({ captureException, setContext, setUser }) => {
          if (context?.user) {
            setUser({
              id: context.user.id,
              email: context.user.email,
            });
          }

          if (context?.metadata) {
            setContext('additional_info', context.metadata);
          }

          if (context?.page) {
            setContext('page_info', {
              page: context.page,
              action: context.action,
            });
          }

          captureException(error);
        });
      } catch (sentryError) {
        console.warn('Failed to capture error with Sentry:', sentryError);
      }
    }

    // Also send to custom error tracking endpoint
    this.logErrorToBackend(error, context);
  }

  // Performance monitoring
  trackPerformance(metric: PerformanceMetric) {
    if (this.environment === 'development') {
      console.log('Performance Metric:', metric);
    }

    // Track with Google Analytics if available
    if (this.analyticsEnabled && (window as any).gtag) {
      (window as any).gtag('event', 'performance_metric', {
        metric_name: metric.name,
        metric_value: metric.value,
        custom_parameter: metric.metadata,
      });
    }

    // Send to backend for storage
    this.logPerformanceToBackend(metric);
  }

  // Usage analytics
  trackEvent(event: UsageEvent) {
    if (this.environment === 'development') {
      console.log('Usage Event:', event);
    }

    // Track with Google Analytics
    if (this.analyticsEnabled && (window as any).gtag) {
      (window as any).gtag('event', event.event, {
        ...event.properties,
        user_id: event.user?.id,
      });
    }

    // Send to backend
    this.logEventToBackend(event);
  }

  // Page view tracking
  trackPageView(page: string, user?: User) {
    if (this.analyticsEnabled && (window as any).gtag) {
      (window as any).gtag('config', import.meta.env.VITE_GOOGLE_ANALYTICS_ID, {
        page_title: page,
        page_location: window.location.href,
        user_id: user?.id,
      });
    }
  }

  // Custom backend logging
  private async logErrorToBackend(error: Error, context?: ErrorContext) {
    try {
      if (!this.apiUrl) return;

      await fetch(`${this.apiUrl}/rest/v1/error_logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          error_message: error.message,
          error_stack: error.stack,
          user_id: context?.user?.id,
          page: context?.page,
          action: context?.action,
          metadata: context?.metadata,
          environment: this.environment,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (logError) {
      console.warn('Failed to log error to backend:', logError);
    }
  }

  private async logPerformanceToBackend(metric: PerformanceMetric) {
    try {
      if (!this.apiUrl) return;

      await fetch(`${this.apiUrl}/rest/v1/performance_logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          metric_name: metric.name,
          metric_value: metric.value,
          metadata: metric.metadata,
          environment: this.environment,
          timestamp: new Date(metric.timestamp).toISOString(),
        }),
      });
    } catch (logError) {
      console.warn('Failed to log performance to backend:', logError);
    }
  }

  private async logEventToBackend(event: UsageEvent) {
    try {
      if (!this.apiUrl) return;

      await fetch(`${this.apiUrl}/rest/v1/usage_logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          event_name: event.event,
          properties: event.properties,
          user_id: event.user?.id,
          environment: this.environment,
          timestamp: new Date(event.timestamp).toISOString(),
        }),
      });
    } catch (logError) {
      console.warn('Failed to log event to backend:', logError);
    }
  }

  // Health check for monitoring
  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; details: Record<string, any> }> {
    const checks = {
      frontend: 'healthy',
      supabase: 'unknown',
      timestamp: new Date().toISOString(),
    };

    try {
      // Test Supabase connection
      if (this.apiUrl) {
        const response = await fetch(`${this.apiUrl}/rest/v1/`, {
          method: 'HEAD',
          headers: {
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
        });
        checks.supabase = response.ok ? 'healthy' : 'unhealthy';
      }
    } catch (error) {
      checks.supabase = 'unhealthy';
    }

    const overall = Object.values(checks).every(status => 
      typeof status === 'string' && status !== 'unhealthy'
    ) ? 'healthy' : 'unhealthy';

    return { status: overall, details: checks };
  }
}

export const monitoring = new MonitoringService();

// Performance observer for automatic tracking
if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'navigation') {
        monitoring.trackPerformance({
          name: 'page_load_time',
          value: entry.duration,
          timestamp: Date.now(),
          metadata: {
            type: entry.type,
            url: window.location.href,
          },
        });
      }
    }
  });

  try {
    observer.observe({ type: 'navigation', buffered: true });
  } catch (e) {
    console.warn('Performance observer not supported:', e);
  }
}
