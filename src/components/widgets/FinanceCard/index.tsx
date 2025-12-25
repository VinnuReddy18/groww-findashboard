'use client';

import { WidgetConfig } from '@/types';
import { useMultipleQuotes, useMarketMovers } from '@/hooks';
import { formatCurrency, formatPercent, getChangeColorClass, getChangeBgClass } from '@/utils';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui';

interface FinanceCardProps {
    config: WidgetConfig;
}

export function FinanceCard({ config }: FinanceCardProps) {
    const cardType = config.cardType || 'watchlist';
    const symbols = config.symbols || [];

    // Use different hooks based on card type
    const {
        data: quotes,
        error: quotesError,
        isLoading: quotesLoading,
        mutate: mutateQuotes
    } = useMultipleQuotes(
        cardType === 'watchlist' || cardType === 'performance' ? symbols : [],
        (config.refreshInterval || 30) * 1000
    );

    const {
        data: movers,
        error: moversError,
        isLoading: moversLoading,
        mutate: mutateMovers
    } = useMarketMovers(
        cardType === 'gainers' ? 'gainers' : 'losers',
        (config.refreshInterval || 60) * 1000
    );

    const isLoading = cardType === 'gainers' || cardType === 'losers' ? moversLoading : quotesLoading;
    const error = cardType === 'gainers' || cardType === 'losers' ? moversError : quotesError;
    const handleRetry = () => {
        if (cardType === 'gainers' || cardType === 'losers') {
            mutateMovers();
        } else {
            mutateQuotes();
        }
    };

    if (isLoading) return <LoadingState size="sm" message="Loading..." />;
    if (error) return <ErrorState message="Failed to load data" onRetry={handleRetry} />;

    // Render based on card type
    switch (cardType) {
        case 'watchlist':
            return <WatchlistCard quotes={quotes || []} />;
        case 'gainers':
            return <MoversCard movers={movers || []} type="gainers" />;
        case 'losers':
            return <MoversCard movers={movers || []} type="losers" />;
        case 'performance':
            return <PerformanceCard quotes={quotes || []} />;
        default:
            return <EmptyState message="Unknown card type" />;
    }
}

// Watchlist Card Component
function WatchlistCard({ quotes }: { quotes: { symbol: string; currentPrice: number; change: number; changePercent: number }[] }) {
    if (quotes.length === 0) return <EmptyState message="Add stocks to your watchlist" />;

    return (
        <div className="space-y-2">
            {quotes.map((quote) => (
                <div
                    key={quote.symbol}
                    className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg ${getChangeBgClass(quote.change)} flex items-center justify-center`}>
                            <span className="font-bold text-sm">{quote.symbol.slice(0, 2)}</span>
                        </div>
                        <div>
                            <p className="font-medium text-white">{quote.symbol}</p>
                            <p className="text-xs text-gray-400">{formatCurrency(quote.currentPrice)}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className={`font-medium ${getChangeColorClass(quote.change)}`}>
                            {formatPercent(quote.changePercent)}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

// Market Movers Card Component
function MoversCard({ movers, type }: { movers: { symbol: string; price: number; change: number; changePercent: number }[]; type: 'gainers' | 'losers' }) {
    if (movers.length === 0) return <EmptyState message={`No ${type} data available`} />;

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3">
                <div className={`w-2 h-2 rounded-full ${type === 'gainers' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className="text-xs text-gray-400 uppercase tracking-wide">Top {type}</span>
            </div>
            {movers.slice(0, 4).map((mover, index) => (
                <div
                    key={mover.symbol}
                    className="flex items-center justify-between py-2 border-b border-gray-800/50 last:border-0"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500 w-4">{index + 1}</span>
                        <span className="font-medium text-white">{mover.symbol}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-400">{formatCurrency(mover.price)}</span>
                        <span className={`font-medium ${getChangeColorClass(mover.changePercent)}`}>
                            {formatPercent(mover.changePercent)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// Performance Card Component
function PerformanceCard({ quotes }: { quotes: { symbol: string; currentPrice: number; change: number; changePercent: number }[] }) {
    if (quotes.length === 0) return <EmptyState message="Add stocks to track performance" />;

    const totalValue = quotes.reduce((sum, q) => sum + q.currentPrice, 0);
    const avgChange = quotes.reduce((sum, q) => sum + q.changePercent, 0) / quotes.length;
    const gainers = quotes.filter(q => q.change > 0).length;
    const losers = quotes.filter(q => q.change < 0).length;

    return (
        <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-800/30 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">Portfolio Value</p>
                    <p className="text-lg font-bold text-white">{formatCurrency(totalValue)}</p>
                </div>
                <div className="p-3 bg-gray-800/30 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">Avg. Change</p>
                    <p className={`text-lg font-bold ${getChangeColorClass(avgChange)}`}>
                        {formatPercent(avgChange)}
                    </p>
                </div>
            </div>

            {/* Gainers/Losers Bar */}
            <div>
                <div className="flex justify-between text-xs text-gray-400 mb-2">
                    <span>{gainers} Gainers</span>
                    <span>{losers} Losers</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden flex">
                    <div
                        className="bg-emerald-500 h-full transition-all duration-500"
                        style={{ width: `${(gainers / quotes.length) * 100}%` }}
                    />
                    <div
                        className="bg-red-500 h-full transition-all duration-500"
                        style={{ width: `${(losers / quotes.length) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
