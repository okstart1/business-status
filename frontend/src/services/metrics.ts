import api from './api';
import type { Metric, ChartDataPoint, AnalyticsData, ApiResponse } from '../types';

export const metricsService = {
  /**
   * Get dashboard metrics
   */
  getDashboardMetrics: async (): Promise<Metric[]> => {
    try {
      const response = await api.get<ApiResponse<Metric[]>>('/api/metrics/dashboard');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch dashboard metrics'
      );
    }
  },

  /**
   * Get revenue data for charts
   */
  getRevenueData: async (period: string = '30d'): Promise<ChartDataPoint[]> => {
    try {
      const response = await api.get<ApiResponse<ChartDataPoint[]>>(
        `/api/metrics/revenue?period=${period}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch revenue data'
      );
    }
  },

  /**
   * Get user growth data
   */
  getUserGrowthData: async (period: string = '30d'): Promise<ChartDataPoint[]> => {
    try {
      const response = await api.get<ApiResponse<ChartDataPoint[]>>(
        `/api/metrics/users?period=${period}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch user growth data'
      );
    }
  },

  /**
   * Get conversion rate data
   */
  getConversionData: async (period: string = '30d'): Promise<ChartDataPoint[]> => {
    try {
      const response = await api.get<ApiResponse<ChartDataPoint[]>>(
        `/api/metrics/conversions?period=${period}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch conversion data'
      );
    }
  },

  /**
   * Get traffic/sessions data
   */
  getTrafficData: async (period: string = '30d'): Promise<ChartDataPoint[]> => {
    try {
      const response = await api.get<ApiResponse<ChartDataPoint[]>>(
        `/api/metrics/traffic?period=${period}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch traffic data'
      );
    }
  },

  /**
   * Get all analytics data at once
   */
  getAnalyticsData: async (period: string = '30d'): Promise<AnalyticsData> => {
    try {
      const response = await api.get<ApiResponse<AnalyticsData>>(
        `/api/analytics?period=${period}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch analytics data'
      );
    }
  },

  /**
   * Get top performing metrics
   */
  getTopMetrics: async (limit: number = 5): Promise<Metric[]> => {
    try {
      const response = await api.get<ApiResponse<Metric[]>>(
        `/api/metrics/top?limit=${limit}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch top metrics'
      );
    }
  },

  /**
   * Get metrics by category
   */
  getMetricsByCategory: async (category: string): Promise<Metric[]> => {
    try {
      const response = await api.get<ApiResponse<Metric[]>>(
        `/api/metrics/category/${category}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch metrics by category'
      );
    }
  },

  /**
   * Export metrics data
   */
  exportMetrics: async (format: 'csv' | 'xlsx', metrics: string[]): Promise<Blob> => {
    try {
      const response = await api.post(
        `/api/metrics/export`,
        { format, metrics },
        { responseType: 'blob' }
      );
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to export metrics'
      );
    }
  },

  /**
   * Get real-time metrics (for live updates)
   */
  getRealTimeMetrics: async (): Promise<Metric[]> => {
    try {
      const response = await api.get<ApiResponse<Metric[]>>('/api/metrics/realtime');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch real-time metrics'
      );
    }
  },

  /**
   * Get historical comparison data
   */
  getComparisonData: async (
    metric: string,
    currentPeriod: string,
    previousPeriod: string
  ): Promise<{
    current: ChartDataPoint[];
    previous: ChartDataPoint[];
    comparison: {
      change: number;
      percentage: number;
      trend: 'up' | 'down' | 'neutral';
    };
  }> => {
    try {
      const response = await api.get(
        `/api/metrics/${metric}/compare?current=${currentPeriod}&previous=${previousPeriod}`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch comparison data'
      );
    }
  },
};