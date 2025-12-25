// Widget Types
export type WidgetType = 'stock-table' | 'finance-card' | 'stock-chart';

export type FinanceCardType = 'watchlist' | 'gainers' | 'losers' | 'performance' | 'financial-data';

export type ChartInterval = '1D' | '1W' | '1M' | '3M' | '1Y';

export type ChartType = 'candlestick' | 'line';

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  // Stock Table specific
  symbols?: string[];
  columns?: string[];
  // Finance Card specific
  cardType?: FinanceCardType;
  // Chart specific
  symbol?: string;
  chartType?: ChartType;
  interval?: ChartInterval;
  // Common
  refreshInterval?: number; // in seconds
  customFields?: string[];
}

export interface WidgetLayout {
  i: string; // widget id
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
}

export interface DashboardState {
  widgets: WidgetConfig[];
  layouts: {
    lg: WidgetLayout[];
    md: WidgetLayout[];
    sm: WidgetLayout[];
  };
  theme: 'light' | 'dark';
}

// Default widget sizes by type
export const DEFAULT_WIDGET_SIZES: Record<WidgetType, { w: number; h: number; minW: number; minH: number }> = {
  'stock-table': { w: 6, h: 4, minW: 4, minH: 3 },
  'finance-card': { w: 3, h: 2, minW: 2, minH: 2 },
  'stock-chart': { w: 6, h: 4, minW: 4, minH: 3 },
};
