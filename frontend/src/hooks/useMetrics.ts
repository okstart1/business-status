import { useState, useEffect, useCallback } from 'react';
import type { Metric, LoadingState } from '../types';
import { metricsService } from '../services/metrics';

interface UseMetricsOptions {
  autoFetch?: boolean;
  refreshInterval?: number;
}

interface UseMetricsReturn extends LoadingState {
  metrics: Metric[];
  refreshMetrics: () => Promise<void>;
  getMetricsByCategory: (category: string) => Promise<void>;
}

export const useMetrics = (options: UseMetricsOptions = {}): UseMetricsReturn => {
  const { autoFetch = true, refreshInterval } = options;

  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await metricsService.getDashboardMetrics();
      setMetrics(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch metrics';
      setError(errorMessage);
      console.error('Error fetching metrics:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshMetrics = useCallback(async () => {
    await fetchMetrics();
  }, [fetchMetrics]);

  const getMetricsByCategory = useCallback(async (category: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await metricsService.getMetricsByCategory(category);
      setMetrics(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch metrics by category';
      setError(errorMessage);
      console.error('Error fetching metrics by category:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchMetrics();
    }
  }, [autoFetch, fetchMetrics]);

  // Set up refresh interval
  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      const interval = setInterval(fetchMetrics, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, fetchMetrics]);

  return {
    metrics,
    isLoading,
    error,
    refreshMetrics,
    getMetricsByCategory,
  };
};