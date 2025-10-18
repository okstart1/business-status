import { useState, useEffect, useCallback } from 'react';
import type { DashboardStats, DashboardConfig, LoadingState } from '../types';
import { dashboardService } from '../services/dashboard';

interface UseDashboardOptions {
  autoFetch?: boolean;
  refreshInterval?: number;
}

interface UseDashboardReturn extends LoadingState {
  stats: DashboardStats | null;
  config: DashboardConfig | null;
  recentActivity: any[];
  alerts: any[];
  refreshDashboard: () => Promise<void>;
  updateConfig: (config: Partial<DashboardConfig>) => Promise<void>;
  refreshStats: () => Promise<void>;
  refreshActivity: () => Promise<void>;
  dismissAlert: (alertId: string) => Promise<void>;
}

export const useDashboard = (options: UseDashboardOptions = {}): UseDashboardReturn => {
  const { autoFetch = true, refreshInterval } = options;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [config, setConfig] = useState<DashboardConfig | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      throw err;
    }
  }, []);

  const fetchConfig = useCallback(async () => {
    try {
      const data = await dashboardService.getDashboardConfig();
      setConfig(data);
    } catch (err) {
      console.error('Error fetching dashboard config:', err);
      // Don't throw here as config is not critical
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    try {
      const data = await dashboardService.getRecentActivity();
      setRecentActivity(data);
    } catch (err) {
      console.error('Error fetching recent activity:', err);
      // Don't throw here as activity is not critical
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    try {
      const data = await dashboardService.getAlerts();
      setAlerts(data);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      // Don't throw here as alerts are not critical
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchStats(),
        fetchConfig(),
        fetchActivity(),
        fetchAlerts(),
      ]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [fetchStats, fetchConfig, fetchActivity, fetchAlerts]);

  const refreshDashboard = useCallback(async () => {
    await fetchAllData();
  }, [fetchAllData]);

  const refreshStats = useCallback(async () => {
    setError(null);
    try {
      await fetchStats();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh stats';
      setError(errorMessage);
    }
  }, [fetchStats]);

  const refreshActivity = useCallback(async () => {
    try {
      await fetchActivity();
    } catch (err) {
      console.error('Error refreshing activity:', err);
    }
  }, [fetchActivity]);

  const updateConfig = useCallback(async (configUpdate: Partial<DashboardConfig>) => {
    if (!config) return;

    try {
      const updatedConfig = await dashboardService.updateDashboardConfig(configUpdate);
      setConfig(updatedConfig);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update config';
      setError(errorMessage);
      throw err;
    }
  }, [config]);

  const dismissAlert = useCallback(async (alertId: string) => {
    try {
      await dashboardService.dismissAlert(alertId);
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to dismiss alert';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchAllData();
    }
  }, [autoFetch, fetchAllData]);

  // Set up refresh interval
  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      const interval = setInterval(fetchAllData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, fetchAllData]);

  return {
    stats,
    config,
    recentActivity,
    alerts,
    isLoading,
    error,
    refreshDashboard,
    updateConfig,
    refreshStats,
    refreshActivity,
    dismissAlert,
  };
};