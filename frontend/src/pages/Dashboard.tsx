import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { DashboardStats, Metric } from '../types';
import { dashboardAPI } from '../services/api';
import { useMetrics } from '../hooks/useMetrics';
import MetricCard from '../components/MetricCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import { SkeletonCard } from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const { metrics, isLoading: metricsLoading } = useMetrics({
    autoFetch: true,
    refreshInterval: 30000, // Refresh every 30 seconds
  });

  // Sample data for charts
  const revenueData = [
    { date: '2024-01-01', value: 4000 },
    { date: '2024-01-02', value: 3000 },
    { date: '2024-01-03', value: 5000 },
    { date: '2024-01-04', value: 4500 },
    { date: '2024-01-05', value: 6000 },
    { date: '2024-01-06', value: 5500 },
    { date: '2024-01-07', value: 7000 },
  ];

  const userGrowthData = [
    { date: '2024-01-01', value: 400 },
    { date: '2024-01-02', value: 300 },
    { date: '2024-01-03', value: 500 },
    { date: '2024-01-04', value: 450 },
    { date: '2024-01-05', value: 600 },
    { date: '2024-01-06', value: 550 },
    { date: '2024-01-07', value: 700 },
  ];

  // Mock metrics data when real data is not available
  const mockMetrics: Metric[] = [
    {
      id: 'total-users',
      title: 'Total Users',
      value: 12847,
      formatType: 'number',
      trend: {
        value: 12.5,
        direction: 'up',
        period: 'vs last month',
      },
      icon: '👥',
      color: 'bg-blue-100',
    },
    {
      id: 'total-revenue',
      title: 'Total Revenue',
      value: 89432,
      formatType: 'currency',
      trend: {
        value: 8.2,
        direction: 'up',
        period: 'vs last month',
      },
      icon: '💰',
      color: 'bg-green-100',
    },
    {
      id: 'active-users',
      title: 'Active Users',
      value: 8923,
      formatType: 'number',
      trend: {
        value: 5.1,
        direction: 'up',
        period: 'vs last week',
      },
      icon: '📊',
      color: 'bg-yellow-100',
    },
    {
      id: 'conversion-rate',
      title: 'Conversion Rate',
      value: 3.2,
      formatType: 'percentage',
      trend: {
        value: 0.3,
        direction: 'down',
        period: 'vs last month',
      },
      icon: '📈',
      color: 'bg-purple-100',
    },
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardAPI.getStats();
        setStats(data);
      } catch (err) {
        setError('Failed to fetch dashboard stats');
        // Set mock data for development
        setStats({
          totalUsers: 12847,
          totalRevenue: 89432,
          activeUsers: 8923,
          conversionRate: 3.2,
          monthlyGrowth: 12.5,
          averageOrderValue: 156.78,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const displayMetrics = metrics.length > 0 ? metrics : mockMetrics;

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton loading */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard className="h-80" />
          <SkeletonCard className="h-80" />
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Failed to load dashboard"
          description={error}
          icon="⚠️"
          action={{
            label: 'Retry',
            onClick: () => window.location.reload(),
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
        <p className="text-blue-100">
          Here's what's happening with your business today.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayMetrics.map((metric) => (
          <MetricCard
            key={metric.id}
            metric={metric}
            loading={metricsLoading}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <LineChart
          data={revenueData}
          title="Revenue Trend"
          height={300}
          xAxisKey="date"
          yAxisKey="value"
          color="#10B981"
          formatTooltip={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
        />

        {/* User Growth Chart */}
        <BarChart
          data={userGrowthData}
          title="User Growth"
          height={300}
          xAxisKey="date"
          yAxisKey="value"
          color="#3B82F6"
          formatTooltip={(value) => [`${value.toLocaleString()}`, 'New Users']}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/analytics')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <span className="mr-2">📊</span>
            View Analytics
          </button>
          <button
            onClick={() => navigate('/users')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <span className="mr-2">👥</span>
            Manage Users
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <span className="mr-2">⚙️</span>
            Settings
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all
          </button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-green-600 text-sm">💰</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">New sale completed</p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>
            <span className="text-sm font-medium text-green-600">+$245.00</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-blue-600 text-sm">👥</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">New user registered</p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-yellow-600 text-sm">📊</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Weekly report generated</p>
                <p className="text-xs text-gray-500">1 hour ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;