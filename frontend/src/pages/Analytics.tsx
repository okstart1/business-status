import React, { useState, useEffect } from 'react';
import type { AnalyticsData, ChartDataPoint } from '../types';
import { metricsService } from '../services/metrics';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import { LoadingSpinner } from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Analytics: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  const periods = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' },
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await metricsService.getAnalyticsData(selectedPeriod);
      setAnalyticsData(data);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Analytics fetch error:', err);

      // Mock data for development
      setAnalyticsData({
        revenue: generateMockData('revenue'),
        users: generateMockData('users'),
        conversions: generateMockData('conversions'),
        traffic: generateMockData('traffic'),
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (type: string): ChartDataPoint[] => {
    const days = selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : selectedPeriod === '90d' ? 90 : 365;
    const data: ChartDataPoint[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      let value = 0;
      switch (type) {
        case 'revenue':
          value = Math.floor(Math.random() * 10000) + 5000;
          break;
        case 'users':
          value = Math.floor(Math.random() * 1000) + 200;
          break;
        case 'conversions':
          value = Math.floor(Math.random() * 100) + 10;
          break;
        case 'traffic':
          value = Math.floor(Math.random() * 5000) + 1000;
          break;
      }

      data.push({
        date: date.toISOString().split('T')[0],
        value,
        label: date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        }),
      });
    }

    return data;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  if (error && !analyticsData) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Failed to load analytics"
          description={error}
          icon="⚠️"
          action={{
            label: 'Retry',
            onClick: fetchAnalyticsData,
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics</h1>
        <div className="mt-4 sm:mt-0">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="block w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            {periods.map((period) => (
              <option key={period.value} value={period.value}>
                {period.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {analyticsData && (
        <>
          {/* Revenue Chart */}
          <LineChart
            data={analyticsData.revenue}
            title="Revenue Trend"
            height={350}
            xAxisKey="date"
            yAxisKey="value"
            color="#10B981"
            formatTooltip={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
          />

          {/* User Growth and Traffic */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BarChart
              data={analyticsData.users}
              title="User Growth"
              height={300}
              xAxisKey="date"
              yAxisKey="value"
              color="#3B82F6"
              formatTooltip={(value) => [`${value.toLocaleString()}`, 'New Users']}
            />

            <LineChart
              data={analyticsData.traffic}
              title="Website Traffic"
              height={300}
              xAxisKey="date"
              yAxisKey="value"
              color="#8B5CF6"
              formatTooltip={(value) => [`${value.toLocaleString()}`, 'Sessions']}
            />
          </div>

          {/* Conversions */}
          <BarChart
            data={analyticsData.conversions}
            title="Conversion Rate"
            height={300}
            xAxisKey="date"
            yAxisKey="value"
            color="#F59E0B"
            formatTooltip={(value) => [`${value}%`, 'Conversion Rate']}
          />

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 text-sm">💰</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                  <p className="text-xl font-semibold text-gray-900">
                    ${analyticsData.revenue.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-sm">👥</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">New Users</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {analyticsData.users.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 text-sm">📊</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Sessions</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {analyticsData.traffic.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <span className="text-yellow-600 text-sm">📈</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Avg. Conversion</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {(analyticsData.conversions.reduce((sum, item) => sum + item.value, 0) / analyticsData.conversions.length).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>
            <div className="flex flex-wrap gap-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                📊 Export as CSV
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                📈 Export as Excel
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                📄 Generate Report
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;