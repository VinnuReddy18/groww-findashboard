'use client';

import { useState } from 'react';
import { Modal, Button } from '@/components/ui';
import { useDashboardStore } from '@/store';
import { WidgetType, FinanceCardType, ChartInterval } from '@/types';

interface AddWidgetModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const WIDGET_TYPES: { type: WidgetType; label: string; description: string; icon: string }[] = [
    {
        type: 'stock-table',
        label: 'Stock Table',
        description: 'Paginated list of stocks with search and filters',
        icon: '📊',
    },
    {
        type: 'finance-card',
        label: 'Finance Card',
        description: 'Watchlist, market movers, or performance data',
        icon: '💳',
    },
    {
        type: 'stock-chart',
        label: 'Stock Chart',
        description: 'Candlestick or line chart for a stock',
        icon: '📈',
    },
];

const CARD_TYPES: { type: FinanceCardType; label: string }[] = [
    { type: 'watchlist', label: 'Watchlist' },
    { type: 'gainers', label: 'Market Gainers' },
    { type: 'losers', label: 'Market Losers' },
    { type: 'performance', label: 'Performance' },
];

export function AddWidgetModal({ isOpen, onClose }: AddWidgetModalProps) {
    const { addWidget } = useDashboardStore();
    const [step, setStep] = useState(1);
    const [selectedType, setSelectedType] = useState<WidgetType | null>(null);
    const [title, setTitle] = useState('');
    const [symbol, setSymbol] = useState('AAPL');
    const [symbols, setSymbols] = useState('AAPL, GOOGL, MSFT, AMZN');
    const [cardType, setCardType] = useState<FinanceCardType>('watchlist');
    const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick');
    const [interval, setInterval] = useState<ChartInterval>('1M');

    const resetForm = () => {
        setStep(1);
        setSelectedType(null);
        setTitle('');
        setSymbol('AAPL');
        setSymbols('AAPL, GOOGL, MSFT, AMZN');
        setCardType('watchlist');
        setChartType('candlestick');
        setInterval('1M');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSelectType = (type: WidgetType) => {
        setSelectedType(type);
        setTitle(WIDGET_TYPES.find(w => w.type === type)?.label || '');
        setStep(2);
    };

    const handleCreate = () => {
        if (!selectedType) return;

        const config: Record<string, unknown> = { title: title || undefined };

        switch (selectedType) {
            case 'stock-table':
                config.symbols = symbols.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
                break;
            case 'finance-card':
                config.cardType = cardType;
                config.symbols = symbols.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
                break;
            case 'stock-chart':
                config.symbol = symbol.toUpperCase();
                config.chartType = chartType;
                config.interval = interval;
                break;
        }

        addWidget(selectedType, config);
        handleClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Add Widget" size="lg">
            {step === 1 && (
                <div className="space-y-3">
                    <p className="text-gray-400 text-sm mb-4">Select a widget type to add to your dashboard</p>
                    {WIDGET_TYPES.map((widget) => (
                        <button
                            key={widget.type}
                            onClick={() => handleSelectType(widget.type)}
                            className="w-full flex items-center gap-4 p-4 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-xl transition-all duration-200 text-left group"
                        >
                            <span className="text-3xl">{widget.icon}</span>
                            <div className="flex-1">
                                <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">{widget.label}</h3>
                                <p className="text-sm text-gray-400">{widget.description}</p>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 group-hover:text-blue-400 transition-colors" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                        </button>
                    ))}
                </div>
            )}

            {step === 2 && selectedType && (
                <div className="space-y-4">
                    <button
                        onClick={() => setStep(1)}
                        className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Back
                    </button>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Widget Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter widget title"
                        />
                    </div>

                    {selectedType === 'stock-table' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Stock Symbols (comma separated)</label>
                            <input
                                type="text"
                                value={symbols}
                                onChange={(e) => setSymbols(e.target.value)}
                                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="AAPL, GOOGL, MSFT"
                            />
                        </div>
                    )}

                    {selectedType === 'finance-card' && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Card Type</label>
                                <select
                                    value={cardType}
                                    onChange={(e) => setCardType(e.target.value as FinanceCardType)}
                                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {CARD_TYPES.map((type) => (
                                        <option key={type.type} value={type.type}>{type.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Stock Symbols (comma separated)</label>
                                <input
                                    type="text"
                                    value={symbols}
                                    onChange={(e) => setSymbols(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="AAPL, GOOGL"
                                />
                            </div>
                        </>
                    )}

                    {selectedType === 'stock-chart' && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Stock Symbol</label>
                                <input
                                    type="text"
                                    value={symbol}
                                    onChange={(e) => setSymbol(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="AAPL"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Chart Type</label>
                                    <select
                                        value={chartType}
                                        onChange={(e) => setChartType(e.target.value as 'candlestick' | 'line')}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="candlestick">Candlestick</option>
                                        <option value="line">Line</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Time Interval</label>
                                    <select
                                        value={interval}
                                        onChange={(e) => setInterval(e.target.value as ChartInterval)}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="1D">1 Day</option>
                                        <option value="1W">1 Week</option>
                                        <option value="1M">1 Month</option>
                                        <option value="3M">3 Months</option>
                                        <option value="1Y">1 Year</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    <div className="flex gap-3 pt-4">
                        <Button variant="secondary" onClick={handleClose} className="flex-1">
                            Cancel
                        </Button>
                        <Button onClick={handleCreate} className="flex-1">
                            Add Widget
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    );
}
