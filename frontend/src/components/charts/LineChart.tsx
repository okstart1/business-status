import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { ChartDataPoint } from '../../types';

interface LineChartProps {
  data: ChartDataPoint[];
  title?: string;
  height?: number;
  xAxisKey?: string;
  yAxisKey?: string;
  color?: string;
  strokeWidth?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  formatTooltip?: (value: any, name: string) => [string, string];
  className?: string;
}

const LineChart: React.FC<LineChartProps> = ({
  data,
  title,
  height = 300,
  xAxisKey = 'date',
  yAxisKey = 'value',
  color = '#3B82F6',
  strokeWidth = 2,
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  formatTooltip,
  className = '',
}) => {
  const defaultTooltipFormatter = (value: any, name: string) => {
    if (formatTooltip) {
      return formatTooltip(value, name);
    }

    // Format numbers with commas and handle currency
    const formattedValue = typeof value === 'number'
      ? value.toLocaleString()
      : value;

    return [formattedValue, name];
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${className}`}>
      {title && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      )}

      <ResponsiveContainer width="100%" height={height}>
        <RechartsLineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          )}

          <XAxis
            dataKey={xAxisKey}
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              if (typeof value === 'number') {
                // Format large numbers with K, M suffixes
                if (value >= 1000000) {
                  return `${(value / 1000000).toFixed(1)}M`;
                }
                if (value >= 1000) {
                  return `${(value / 1000).toFixed(1)}K`;
                }
                return value.toLocaleString();
              }
              return value;
            }}
          />

          {showTooltip && (
            <Tooltip
              formatter={defaultTooltipFormatter}
              labelClassName="text-gray-600"
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                fontSize: '14px',
              }}
            />
          )}

          {showLegend && <Legend />}

          <Line
            type="monotone"
            dataKey={yAxisKey}
            stroke={color}
            strokeWidth={strokeWidth}
            dot={{
              fill: color,
              strokeWidth: 2,
              r: 4,
            }}
            activeDot={{
              r: 6,
              stroke: color,
              strokeWidth: 2,
              fill: 'white',
            }}
            connectNulls={false}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LineChart;