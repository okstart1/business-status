// User and Authentication Types
export interface User {
  id: string; // UUID from backend
  email: string;
  username: string; // Backend uses username, not name
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Optional frontend-only fields
  avatar?: string;
  role?: string;
}

export interface AuthUser extends User {
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string; // Backend expects username, not name
  email: string;
  password: string;
  confirmPassword?: string; // Frontend-only for validation
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Dashboard and Metrics Types
export interface Metric {
  id: string;
  title: string;
  value: number;
  formatType: 'currency' | 'percentage' | 'number';
  trend: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    period: string;
  };
  icon?: string;
  color?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalRevenue: number;
  activeUsers: number;
  conversionRate: number;
  monthlyGrowth: number;
  averageOrderValue: number;
}

export interface DashboardConfig {
  id: string;
  userId: string; // UUID to match backend
  layout: 'grid' | 'list';
  widgets: string[];
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Chart and Analytics Types
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
  category?: string;
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'area';
  title: string;
  data: ChartDataPoint[];
  xAxisKey: string;
  yAxisKey: string;
  colorScheme?: string[];
}

export interface AnalyticsData {
  revenue: ChartDataPoint[];
  users: ChartDataPoint[];
  conversions: ChartDataPoint[];
  traffic: ChartDataPoint[];
}

// Table Types
export interface TableColumn<T = any> {
  key: keyof T;
  title: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, record: T) => React.ReactNode;
  width?: string;
}

export interface TableData {
  id: string | number;
  [key: string]: any;
}

export interface PaginationConfig {
  current: number;
  pageSize: number;
  total: number;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  errors?: Record<string, string[]>;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Component State Types
export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface FormState<T> {
  values: T;
  errors: Record<keyof T, string>;
  touched: Record<keyof T, boolean>;
  isSubmitting: boolean;
}

// Settings Types
export interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  dashboard: {
    defaultView: string;
    refreshInterval: number;
  };
}

// Navigation Types
export interface NavItem {
  key: string;
  label: string;
  icon: string;
  path: string;
  children?: NavItem[];
  badge?: string | number;
}

// Filter and Search Types
export interface FilterOption {
  label: string;
  value: string | number;
  count?: number;
}

export interface SearchFilters {
  query?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  status?: string[];
  categories?: string[];
  [key: string]: any;
}

// Utility Types
export type TrendDirection = 'up' | 'down' | 'neutral';
export type ThemeMode = 'light' | 'dark';
export type ViewMode = 'grid' | 'list';
export type ChartType = 'line' | 'bar' | 'pie' | 'area' | 'donut';