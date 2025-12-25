'use client';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import { useDashboardStore } from '@/store';
import { WidgetContainer } from './WidgetContainer';
import { AddWidgetModal } from './AddWidgetModal';
import { StockTable } from '@/components/widgets/StockTable';
import { FinanceCard } from '@/components/widgets/FinanceCard';
import { StockChart } from '@/components/widgets/StockChart';
import { WidgetConfig } from '@/types';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const COLS = 12;
const ROW_HEIGHT = 100;

export function DashboardGrid() {
    const { widgets, layouts, updateLayouts } = useDashboardStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [configureWidgetId, setConfigureWidgetId] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(1200);

    // Handle container resize
    useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        };

        updateWidth();
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, []);

    const handleLayoutChange = useCallback(
        (layout: Layout[]) => {
            const newLayouts = {
                lg: layout,
                md: layout.map(l => ({ ...l, w: Math.min(l.w, 6) })),
                sm: layout.map(l => ({ ...l, w: 2, x: 0 })),
            };
            updateLayouts(newLayouts);
        },
        [updateLayouts]
    );

    const renderWidget = useCallback((config: WidgetConfig) => {
        switch (config.type) {
            case 'stock-table':
                return <StockTable config={config} />;
            case 'finance-card':
                return <FinanceCard config={config} />;
            case 'stock-chart':
                return <StockChart config={config} />;
            default:
                return <div className="text-gray-400">Unknown widget type</div>;
        }
    }, []);

    const currentLayout = useMemo(() => {
        return layouts.lg.map(l => ({
            ...l,
            minW: l.minW || 2,
            minH: l.minH || 2,
        }));
    }, [layouts.lg]);

    return (
        <div ref={containerRef} className="min-h-screen">
            {/* Empty State */}
            {widgets.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Welcome to FinBoard</h2>
                    <p className="text-gray-400 mb-6 max-w-md">
                        Start building your personalized finance dashboard by adding widgets to track stocks, monitor market movements, and visualize data.
                    </p>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-200"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Add Your First Widget
                    </button>
                </div>
            )}

            {/* Grid Layout */}
            {widgets.length > 0 && (
                <GridLayout
                    className="layout"
                    layout={currentLayout}
                    cols={COLS}
                    rowHeight={ROW_HEIGHT}
                    width={containerWidth}
                    margin={[16, 16]}
                    containerPadding={[0, 0]}
                    onLayoutChange={handleLayoutChange}
                    draggableHandle=".widget-drag-handle"
                    isResizable={true}
                    isDraggable={true}
                    useCSSTransforms={true}
                >
                    {widgets.map((widget) => (
                        <div key={widget.id} className="widget-item">
                            <WidgetContainer
                                config={widget}
                                onConfigure={() => setConfigureWidgetId(widget.id)}
                            >
                                {renderWidget(widget)}
                            </WidgetContainer>
                        </div>
                    ))}
                </GridLayout>
            )}

            {/* Add Widget Modal */}
            <AddWidgetModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

            {/* Floating Add Button */}
            {widgets.length > 0 && (
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full shadow-lg shadow-blue-500/25 flex items-center justify-center transition-all duration-200 hover:scale-110 z-40"
                    title="Add Widget"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
    );
}
