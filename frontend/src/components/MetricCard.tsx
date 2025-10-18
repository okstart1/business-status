import React from 'react';
import type { Metric, TrendDirection } from '../types';

interface MetricCardProps {
  metric: Metric;
  className?: string;
  loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, className = '', loading = false }) => {
  const formatValue = (value: number, formatType: string) => {
    switch (formatType) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      case 'number':
      default:
        return value.toLocaleString();
    }
  };

  const getTrendIcon = (direction: TrendDirection) => {
    switch (direction) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      case 'neutral':
      default:
        return '➡️';
    }
  };

  const getTrendColor = (direction: TrendDirection) => {
    switch (direction) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      case 'neutral':
      default:
        return 'text-gray-600';
    }
  };

  const getTrendBgColor = (direction: TrendDirection) => {
    switch (direction) {
      case 'up':
        return 'bg-green-50';
      case 'down':
        return 'bg-red-50';
      case 'neutral':
      default:
        return 'bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="ml-4 flex-1">
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="h-4 bg-gray-200 rounded w-16"></div>
            <div className="h-6 bg-gray-200 rounded w-12"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 ${className}`}>
      {/* Header */}
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div
            className={`w-12 h-12 rounded-lg flex items-center justify-center ${metric.color || 'bg-blue-100'}`}
            style={metric.color?.startsWith('#') ? { backgroundColor: metric.color } : undefined}
          >
            <span className="text-xl" role="img" aria-label={metric.title}>
              {metric.icon || '📊'}
            </span>
          </div>
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{metric.title}</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatValue(metric.value, metric.formatType)}
          </p>
        </div>
      </div>

      {/* Trend */}
      <div className="mt-4 flex items-center justify-between">
        <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getTrendBgColor(metric.trend.direction)} ${getTrendColor(metric.trend.direction)}`}>
          <span className="mr-1 text-xs">
            {getTrendIcon(metric.trend.direction)}
          </span>
          <span>
            {metric.trend.direction === 'up' ? '+' : metric.trend.direction === 'down' ? '-' : ''}
            {Math.abs(metric.trend.value)}
            {metric.formatType === 'percentage' ? 'pp' : '%'}
          </span>
        </div>
        <div className="text-sm text-gray-500">
          {metric.trend.period}
        </div>
      </div>

      {/* Visual trend indicator */}
      <div className="mt-3">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div
            className={`h-1 rounded-full transition-all duration-500 ${
              metric.trend.direction === 'up'
                ? 'bg-green-500'
                : metric.trend.direction === 'down'
                ? 'bg-red-500'
                : 'bg-gray-400'
            }`}
            style={{
              width: `${Math.min(Math.abs(metric.trend.value) * 2, 100)}%`,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;