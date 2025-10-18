# Component Specifications - Dashboard/Analytics App

## Component Architecture Overview

This document provides detailed specifications for each component in the Dashboard/Analytics application, including props, state management, and implementation guidelines optimized for rapid development.

## Core UI Components

### 1. MetricCard Component

#### Props Interface
```typescript
interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    value: string;
    period?: string;
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error';
  loading?: boolean;
  error?: string;
  onClick?: () => void;
  className?: string;
}
```

#### States
- **Loading**: Shows skeleton placeholder
- **Error**: Displays error message with retry option
- **Default**: Normal metric display
- **Interactive**: Hover effects when onClick provided

#### Implementation Notes
```jsx
// Usage example
<MetricCard
  title="Total Revenue"
  value="$45,230"
  subtitle="Last 30 days"
  trend={{
    direction: 'up',
    value: '+12.3%',
    period: 'vs last month'
  }}
  icon={<DollarSignIcon />}
  variant="success"
/>
```

#### Responsive Behavior
- Mobile: Full width, reduced padding
- Tablet: 2-column grid
- Desktop: 4-column grid
- Min height: 120px, max height: 160px

### 2. Chart Components

#### Base Chart Props
```typescript
interface BaseChartProps {
  title: string;
  subtitle?: string;
  data: any[];
  loading?: boolean;
  error?: string;
  height?: number;
  className?: string;
  onDataPointClick?: (data: any) => void;
}
```

#### LineChart Component
```typescript
interface LineChartProps extends BaseChartProps {
  xAxis: string;
  yAxis: string[];
  colors?: string[];
  showGrid?: boolean;
  showTooltip?: boolean;
  strokeWidth?: number;
}
```

#### BarChart Component
```typescript
interface BarChartProps extends BaseChartProps {
  xAxis: string;
  yAxis: string;
  orientation?: 'vertical' | 'horizontal';
  stacked?: boolean;
  colors?: string[];
}
```

#### PieChart Component
```typescript
interface PieChartProps extends BaseChartProps {
  dataKey: string;
  nameKey: string;
  showLegend?: boolean;
  innerRadius?: number;
  outerRadius?: number;
}
```

#### Chart Implementation Guidelines
- Use Recharts library for consistency
- Implement loading skeletons for all chart types
- Error boundaries for chart rendering failures
- Responsive sizing with container queries
- Color palette from design system tokens

### 3. DataTable Component

#### Props Interface
```typescript
interface Column<T> {
  key: keyof T;
  title: string;
  width?: number;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, record: T) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  error?: string;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  selection?: {
    selectedRowKeys: string[];
    onChange: (selectedRowKeys: string[]) => void;
  };
  searchable?: boolean;
  exportable?: boolean;
  className?: string;
}
```

#### Features Implementation
- **Sorting**: Click column headers to sort
- **Filtering**: Search input for global filter
- **Pagination**: Bottom pagination controls
- **Selection**: Checkbox selection with bulk actions
- **Responsive**: Horizontal scroll on mobile

#### Mobile Adaptations
- Stack card layout instead of table on < 640px
- Show only essential columns
- Collapsible details for additional data

### 4. Navigation Components

#### Sidebar Component
```typescript
interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  items: NavigationItem[];
  currentPath: string;
  userInfo?: {
    name: string;
    email: string;
    avatar?: string;
  };
}

interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  children?: NavigationItem[];
}
```

#### TopBar Component
```typescript
interface TopBarProps {
  title: string;
  onMenuClick: () => void;
  searchable?: boolean;
  onSearch?: (query: string) => void;
  notifications?: NotificationItem[];
  userMenu?: UserMenuItem[];
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  type?: 'info' | 'warning' | 'error' | 'success';
}
```

### 5. Form Components

#### Input Component
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
}
```

#### Button Component
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}
```

## Page Components

### 1. LoginPage Component

#### Props Interface
```typescript
interface LoginPageProps {
  onLogin: (credentials: LoginCredentials) => Promise<void>;
  loading?: boolean;
  error?: string;
  redirectTo?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}
```

#### Features
- Form validation with real-time feedback
- Loading states during authentication
- Error handling with retry options
- "Remember me" functionality
- Forgot password flow
- Social login options (optional)

### 2. DashboardPage Component

#### Props Interface
```typescript
interface DashboardPageProps {
  metrics: MetricData[];
  chartData: ChartData;
  recentActivity: ActivityItem[];
  loading?: boolean;
  error?: string;
  dateRange?: DateRange;
  onDateRangeChange?: (range: DateRange) => void;
}

interface MetricData {
  id: string;
  title: string;
  value: string | number;
  trend: TrendData;
  icon?: string;
}
```

#### Layout Grid
```css
.dashboard-grid {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

@media (min-width: 768px) {
  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

### 3. AnalyticsPage Component

#### Props Interface
```typescript
interface AnalyticsPageProps {
  primaryChart: ChartConfig;
  secondaryCharts: ChartConfig[];
  filters: FilterConfig[];
  data: AnalyticsData;
  loading?: boolean;
  error?: string;
}

interface ChartConfig {
  id: string;
  type: 'line' | 'bar' | 'pie' | 'area';
  title: string;
  data: any[];
  config: ChartOptions;
}
```

#### Filter System
- Date range picker
- Category filters
- Metric selection
- Export options
- Real-time updates

### 4. SettingsPage Component

#### Props Interface
```typescript
interface SettingsPageProps {
  settings: UserSettings;
  onSettingsChange: (settings: Partial<UserSettings>) => Promise<void>;
  loading?: boolean;
  error?: string;
}

interface UserSettings {
  profile: ProfileSettings;
  preferences: PreferenceSettings;
  security: SecuritySettings;
  notifications: NotificationSettings;
}
```

## State Management Components

### 1. LoadingSpinner Component

#### Variants
```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'white';
  text?: string;
  overlay?: boolean;
}
```

#### Usage Examples
```jsx
// Inline spinner
<LoadingSpinner size="sm" />

// Full page overlay
<LoadingSpinner overlay text="Loading dashboard..." />

// Card loading state
<LoadingSpinner size="md" variant="secondary" />
```

### 2. ErrorBoundary Component

#### Props Interface
```typescript
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<ErrorFallbackProps>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'component' | 'section';
}

interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
  level: string;
}
```

#### Error Types
- **Network Errors**: API failures, timeout
- **Data Errors**: Invalid data format, missing data
- **Component Errors**: Rendering failures
- **Permission Errors**: Unauthorized access

### 3. EmptyState Component

#### Props Interface
```typescript
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  variant?: 'default' | 'search' | 'error' | 'loading';
}
```

#### Variants
- **No Data**: When no data exists
- **Search Results**: When search returns empty
- **Error**: When error prevents data loading
- **Permission**: When user lacks access

## Utility Components

### 1. Toast/Notification System

#### Props Interface
```typescript
interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

### 2. Modal Component

#### Props Interface
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closable?: boolean;
  maskClosable?: boolean;
  children: React.ReactNode;
}
```

### 3. Tooltip Component

#### Props Interface
```typescript
interface TooltipProps {
  content: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click' | 'focus';
  disabled?: boolean;
  children: React.ReactNode;
}
```

## Animation Specifications

### Transition Classes
```css
/* Fade transitions */
.fade-enter {
  opacity: 0;
}
.fade-enter-active {
  opacity: 1;
  transition: opacity 0.3s ease;
}
.fade-exit {
  opacity: 1;
}
.fade-exit-active {
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* Slide transitions */
.slide-enter {
  transform: translateX(-100%);
}
.slide-enter-active {
  transform: translateX(0);
  transition: transform 0.3s ease;
}

/* Scale transitions */
.scale-enter {
  transform: scale(0.95);
  opacity: 0;
}
.scale-enter-active {
  transform: scale(1);
  opacity: 1;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
```

### Micro-interactions
- **Button Press**: Scale down slightly (0.98)
- **Card Hover**: Lift with shadow increase
- **Loading States**: Gentle pulse animation
- **Success Actions**: Green checkmark animation
- **Error States**: Red shake animation

## Testing Specifications

### Component Testing Guidelines
```javascript
// Example test structure
describe('MetricCard', () => {
  it('renders metric data correctly', () => {});
  it('shows loading state', () => {});
  it('handles error state', () => {});
  it('displays trend correctly', () => {});
  it('calls onClick when interactive', () => {});
});
```

### Accessibility Testing
- Screen reader compatibility
- Keyboard navigation
- Color contrast validation
- Focus management
- ARIA attributes

### Performance Testing
- Bundle size analysis
- Render performance
- Memory usage
- Network request optimization
- Code splitting effectiveness

## Implementation Priority

### Phase 1: Core Components (Week 1)
1. Design system setup (colors, typography, spacing)
2. Basic UI components (Button, Input, Card)
3. Layout components (Sidebar, TopBar)
4. Loading and error states

### Phase 2: Data Components (Week 2)
1. MetricCard component
2. Basic chart components
3. DataTable component
4. Authentication pages

### Phase 3: Advanced Features (Week 3)
1. Advanced chart interactions
2. Filtering and search
3. Settings management
4. Notifications system

### Phase 4: Polish & Performance (Week 4)
1. Animations and transitions
2. Performance optimization
3. Accessibility improvements
4. Testing and bug fixes

This component specification provides the detailed blueprint needed for rapid implementation while maintaining consistency and quality across the Dashboard/Analytics application.