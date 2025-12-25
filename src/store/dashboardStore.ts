import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { WidgetConfig, WidgetLayout, WidgetType, DEFAULT_WIDGET_SIZES, ChartInterval, FinanceCardType } from '@/types';

interface DashboardStore {
    widgets: WidgetConfig[];
    layouts: {
        lg: WidgetLayout[];
        md: WidgetLayout[];
        sm: WidgetLayout[];
    };

    // Actions
    addWidget: (type: WidgetType, config?: Partial<WidgetConfig>) => string;
    removeWidget: (id: string) => void;
    updateWidget: (id: string, config: Partial<WidgetConfig>) => void;
    updateLayouts: (layouts: { lg: WidgetLayout[]; md: WidgetLayout[]; sm: WidgetLayout[] }) => void;
    clearDashboard: () => void;
    importDashboard: (data: { widgets: WidgetConfig[]; layouts: { lg: WidgetLayout[]; md: WidgetLayout[]; sm: WidgetLayout[] } }) => void;
    exportDashboard: () => { widgets: WidgetConfig[]; layouts: { lg: WidgetLayout[]; md: WidgetLayout[]; sm: WidgetLayout[] } };
}

const getDefaultWidgetConfig = (type: WidgetType): Partial<WidgetConfig> => {
    switch (type) {
        case 'stock-table':
            return {
                title: 'Stock Watchlist',
                symbols: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'META'],
                columns: ['symbol', 'price', 'change', 'changePercent'],
                refreshInterval: 30,
            };
        case 'finance-card':
            return {
                title: 'Market Overview',
                cardType: 'watchlist' as FinanceCardType,
                symbols: ['AAPL', 'GOOGL'],
                refreshInterval: 30,
            };
        case 'stock-chart':
            return {
                title: 'Stock Chart',
                symbol: 'AAPL',
                chartType: 'candlestick',
                interval: '1M' as ChartInterval,
                refreshInterval: 60,
            };
        default:
            return {};
    }
};

const createLayoutForWidget = (id: string, type: WidgetType, existingLayouts: WidgetLayout[]): WidgetLayout => {
    const sizes = DEFAULT_WIDGET_SIZES[type];

    // Find the next available position
    let maxY = 0;
    existingLayouts.forEach(layout => {
        const bottomY = layout.y + layout.h;
        if (bottomY > maxY) maxY = bottomY;
    });

    return {
        i: id,
        x: 0,
        y: maxY,
        w: sizes.w,
        h: sizes.h,
        minW: sizes.minW,
        minH: sizes.minH,
    };
};

export const useDashboardStore = create<DashboardStore>()(
    persist(
        (set, get) => ({
            widgets: [],
            layouts: { lg: [], md: [], sm: [] },

            addWidget: (type, config = {}) => {
                const id = uuidv4();
                const defaultConfig = getDefaultWidgetConfig(type);

                const newWidget: WidgetConfig = {
                    id,
                    type,
                    title: config.title || defaultConfig.title || 'New Widget',
                    ...defaultConfig,
                    ...config,
                };

                const newLayout = createLayoutForWidget(id, type, get().layouts.lg);

                set(state => ({
                    widgets: [...state.widgets, newWidget],
                    layouts: {
                        lg: [...state.layouts.lg, newLayout],
                        md: [...state.layouts.md, { ...newLayout, w: Math.min(newLayout.w, 6) }],
                        sm: [...state.layouts.sm, { ...newLayout, w: 2, x: 0 }],
                    },
                }));

                return id;
            },

            removeWidget: (id) => {
                set(state => ({
                    widgets: state.widgets.filter(w => w.id !== id),
                    layouts: {
                        lg: state.layouts.lg.filter(l => l.i !== id),
                        md: state.layouts.md.filter(l => l.i !== id),
                        sm: state.layouts.sm.filter(l => l.i !== id),
                    },
                }));
            },

            updateWidget: (id, config) => {
                set(state => ({
                    widgets: state.widgets.map(w =>
                        w.id === id ? { ...w, ...config } : w
                    ),
                }));
            },

            updateLayouts: (layouts) => {
                set({ layouts });
            },

            clearDashboard: () => {
                set({ widgets: [], layouts: { lg: [], md: [], sm: [] } });
            },

            importDashboard: (data) => {
                set({ widgets: data.widgets, layouts: data.layouts });
            },

            exportDashboard: () => {
                const state = get();
                return { widgets: state.widgets, layouts: state.layouts };
            },
        }),
        {
            name: 'finboard-dashboard',
        }
    )
);
