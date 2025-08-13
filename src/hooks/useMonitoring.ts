
import { useEffect } from 'react';
import { useAuth } from './useAuth';
import { monitoring } from '../lib/monitoring';

export const useMonitoring = (pageName?: string) => {
  const { user } = useAuth();

  useEffect(() => {
    if (pageName) {
      monitoring.trackPageView(pageName, user);
    }
  }, [pageName, user]);

  const trackError = (error: Error, context?: { action?: string; metadata?: Record<string, any> }) => {
    monitoring.captureError(error, {
      user,
      page: pageName,
      ...context,
    });
  };

  const trackEvent = (event: string, properties?: Record<string, any>) => {
    monitoring.trackEvent({
      event,
      properties,
      user,
      timestamp: Date.now(),
    });
  };

  const trackPerformance = (name: string, value: number, metadata?: Record<string, any>) => {
    monitoring.trackPerformance({
      name,
      value,
      timestamp: Date.now(),
      metadata,
    });
  };

  return {
    trackError,
    trackEvent,
    trackPerformance,
  };
};
