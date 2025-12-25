'use client';

import { useEffect, useRef, useState } from 'react';
import { WidgetConfig, ChartInterval, StockCandle } from '@/types';
import { useStockCandles, useStockQuote } from '@/hooks';
import { formatCurrency, formatPercent, getChangeColorClass } from '@/utils';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui';
import { createChart, IChartApi, ISeriesApi, CandlestickData, LineData, Time } from 'lightweight-charts';

interface StockChartProps {
    config: WidgetConfig;
}

const INTERVALS: { value: ChartInterval; label: string }[] = [
    { value: '1D', label: '1D' },
    { value: '1W', label: '1W' },
    { value: '1M', label: '1M' },
    { value: '3M', label: '3M' },
    { value: '1Y', label: '1Y' },
];

export function StockChart({ config }: StockChartProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<'Candlestick'> | ISeriesApi<'Line'> | null>(null);

    const symbol = config.symbol || 'AAPL';
    const [interval, setInterval] = useState<ChartInterval>(config.interval || '1M');
    const [chartType, setChartType] = useState<'candlestick' | 'line'>(config.chartType || 'candlestick');

    const { data: candles, error: candlesError, isLoading: candlesLoading, mutate } = useStockCandles(
        symbol,
        interval,
        (config.refreshInterval || 60) * 1000
    );

    const { data: quote } = useStockQuote(symbol, 30000);

    // Initialize chart
    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { color: 'transparent' },
                textColor: '#9CA3AF',
            },
            grid: {
                vertLines: { color: 'rgba(75, 85, 99, 0.3)' },
                horzLines: { color: 'rgba(75, 85, 99, 0.3)' },
            },
            crosshair: {
                mode: 0,
            },
            rightPriceScale: {
                borderColor: 'rgba(75, 85, 99, 0.5)',
            },
            timeScale: {
                borderColor: 'rgba(75, 85, 99, 0.5)',
                timeVisible: true,
            },
            handleScale: {
                mouseWheel: true,
                pinch: true,
            },
            handleScroll: {
                mouseWheel: true,
                pressedMouseMove: true,
                horzTouchDrag: true,
                vertTouchDrag: true,
            },
        });

        chartRef.current = chart;

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({
                    width: chartContainerRef.current.clientWidth,
                    height: chartContainerRef.current.clientHeight,
                });
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
            chartRef.current = null;
            seriesRef.current = null;
        };
    }, []);

    // Update chart data
    useEffect(() => {
        if (!chartRef.current || !candles || candles.length === 0) return;

        // Remove existing series
        if (seriesRef.current) {
            chartRef.current.removeSeries(seriesRef.current);
            seriesRef.current = null;
        }

        // Create new series based on chart type
        if (chartType === 'candlestick') {
            const series = chartRef.current.addCandlestickSeries({
                upColor: '#10B981',
                downColor: '#EF4444',
                borderUpColor: '#10B981',
                borderDownColor: '#EF4444',
                wickUpColor: '#10B981',
                wickDownColor: '#EF4444',
            });

            const candleData: CandlestickData<Time>[] = candles.map((candle: StockCandle) => ({
                time: candle.time as Time,
                open: candle.open,
                high: candle.high,
                low: candle.low,
                close: candle.close,
            }));

            series.setData(candleData);
            seriesRef.current = series;
        } else {
            const series = chartRef.current.addLineSeries({
                color: '#3B82F6',
                lineWidth: 2,
                crosshairMarkerVisible: true,
                crosshairMarkerRadius: 4,
            });

            const lineData: LineData<Time>[] = candles.map((candle: StockCandle) => ({
                time: candle.time as Time,
                value: candle.close,
            }));

            series.setData(lineData);
            seriesRef.current = series;
        }

        chartRef.current.timeScale().fitContent();
    }, [candles, chartType]);

    if (candlesLoading && !candles) return <LoadingState message={`Loading ${symbol} chart...`} />;
    if (candlesError) return <ErrorState message="Failed to load chart data" onRetry={() => mutate()} />;
    if (!candles || candles.length === 0) return <EmptyState message="No chart data available" />;

    return (
        <div className="h-full flex flex-col">
            {/* Header with Quote */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <span className="font-bold text-blue-400">{symbol.slice(0, 2)}</span>
                    </div>
                    <div>
                        <p className="font-semibold text-white">{symbol}</p>
                        {quote && (
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-white">{formatCurrency(quote.currentPrice)}</span>
                                <span className={getChangeColorClass(quote.changePercent)}>
                                    {formatPercent(quote.changePercent)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chart Type Toggle */}
                <div className="flex items-center gap-1 bg-gray-800/50 rounded-lg p-1">
                    <button
                        onClick={() => setChartType('candlestick')}
                        className={`px-2 py-1 text-xs rounded ${chartType === 'candlestick' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Candle
                    </button>
                    <button
                        onClick={() => setChartType('line')}
                        className={`px-2 py-1 text-xs rounded ${chartType === 'line' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Line
                    </button>
                </div>
            </div>

            {/* Interval Selector */}
            <div className="flex items-center gap-1 mb-3">
                {INTERVALS.map((int) => (
                    <button
                        key={int.value}
                        onClick={() => setInterval(int.value)}
                        className={`px-3 py-1 text-xs rounded-lg transition-colors ${interval === int.value
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        {int.label}
                    </button>
                ))}
            </div>

            {/* Chart Container */}
            <div ref={chartContainerRef} className="flex-1 min-h-0" />
        </div>
    );
}
