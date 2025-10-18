import api from './api';
import type { DashboardConfig, DashboardStats, ApiResponse } from '../types';

export const dashboardService = {
  /**
   * Get dashboard statistics
   */
  getStats: async (): Promise<DashboardStats> => {
    try {
      const response = await api.get<ApiResponse<DashboardStats>>('/api/dashboard/stats');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch dashboard stats'
      );
    }
  },

  /**
   * Get user's dashboard configuration
   */
  getDashboardConfig: async (): Promise<DashboardConfig> => {
    try {
      const response = await api.get<ApiResponse<DashboardConfig>>('/api/dashboard/config');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch dashboard configuration'
      );
    }
  },

  /**
   * Update dashboard configuration
   */
  updateDashboardConfig: async (config: Partial<DashboardConfig>): Promise<DashboardConfig> => {
    try {
      const response = await api.put<ApiResponse<DashboardConfig>>(
        '/api/dashboard/config',
        config
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to update dashboard configuration'
      );
    }
  },

  /**
   * Reset dashboard to default configuration
   */
  resetDashboardConfig: async (): Promise<DashboardConfig> => {
    try {
      const response = await api.post<ApiResponse<DashboardConfig>>('/api/dashboard/config/reset');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to reset dashboard configuration'
      );
    }
  },

  /**
   * Get dashboard widget data
   */
  getWidgetData: async (widgetId: string): Promise<any> => {
    try {
      const response = await api.get<ApiResponse<any>>(`/api/dashboard/widgets/${widgetId}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch widget data'
      );
    }
  },

  /**
   * Get recent activity data
   */
  getRecentActivity: async (limit: number = 10): Promise<any[]> => {
    try {
      const response = await api.get<ApiResponse<any[]>>(
        `/api/dashboard/activity?limit=${limit}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch recent activity'
      );
    }
  },

  /**
   * Get quick actions for dashboard
   */
  getQuickActions: async (): Promise<any[]> => {
    try {
      const response = await api.get<ApiResponse<any[]>>('/api/dashboard/quick-actions');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch quick actions'
      );
    }
  },

  /**
   * Execute a quick action
   */
  executeQuickAction: async (actionId: string, params?: any): Promise<any> => {
    try {
      const response = await api.post<ApiResponse<any>>(
        `/api/dashboard/quick-actions/${actionId}`,
        params
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to execute quick action'
      );
    }
  },

  /**
   * Get dashboard alerts/notifications
   */
  getAlerts: async (): Promise<any[]> => {
    try {
      const response = await api.get<ApiResponse<any[]>>('/api/dashboard/alerts');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch alerts'
      );
    }
  },

  /**
   * Dismiss an alert
   */
  dismissAlert: async (alertId: string): Promise<void> => {
    try {
      await api.delete(`/api/dashboard/alerts/${alertId}`);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to dismiss alert'
      );
    }
  },

  /**
   * Get dashboard summary for a specific date range
   */
  getSummary: async (startDate: string, endDate: string): Promise<any> => {
    try {
      const response = await api.get<ApiResponse<any>>(
        `/api/dashboard/summary?start=${startDate}&end=${endDate}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch dashboard summary'
      );
    }
  },

  /**
   * Refresh all dashboard data
   */
  refreshDashboard: async (): Promise<void> => {
    try {
      await api.post('/api/dashboard/refresh');
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to refresh dashboard'
      );
    }
  },
};