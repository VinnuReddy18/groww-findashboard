'use client';

import { useState, useMemo } from 'react';
import { WidgetConfig } from '@/types';
import { useMultipleQuotes } from '@/hooks';
import { formatCurrency, formatPercent, formatChange, getChangeColorClass } from '@/utils';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui';

interface StockTableProps {
    config: WidgetConfig;
}

type SortField = 'symbol' | 'currentPrice' | 'change' | 'changePercent';
type SortDirection = 'asc' | 'desc';

export function StockTable({ config }: StockTableProps) {
    const symbols = config.symbols || [];
    const { data: quotes, error, isLoading, mutate } = useMultipleQuotes(symbols, (config.refreshInterval || 30) * 1000);

    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState<SortField>('symbol');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const filteredAndSortedQuotes = useMemo(() => {
        if (!quotes) return [];

        let filtered = quotes.filter(quote =>
            quote.symbol.toLowerCase().includes(searchTerm.toLowerCase())
        );

        filtered.sort((a, b) => {
            const aVal = a[sortField];
            const bVal = b[sortField];

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortDirection === 'asc'
                    ? aVal.localeCompare(bVal)
                    : bVal.localeCompare(aVal);
            }

            const numA = Number(aVal) || 0;
            const numB = Number(bVal) || 0;
            return sortDirection === 'asc' ? numA - numB : numB - numA;
        });

        return filtered;
    }, [quotes, searchTerm, sortField, sortDirection]);

    const paginatedQuotes = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredAndSortedQuotes.slice(start, start + pageSize);
    }, [filteredAndSortedQuotes, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredAndSortedQuotes.length / pageSize);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const SortIcon = ({ field }: { field: SortField }) => (
        <span className={`ml-1 ${sortField === field ? 'text-blue-400' : 'text-gray-600'}`}>
            {sortField === field ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
        </span>
    );

    if (isLoading) return <LoadingState message="Loading stock data..." />;
    if (error) return <ErrorState message="Failed to load stock data" onRetry={() => mutate()} />;
    if (!quotes || quotes.length === 0) return <EmptyState message="No stocks to display" />;

    return (
        <div className="h-full flex flex-col">
            {/* Search */}
            <div className="mb-3">
                <input
                    type="text"
                    placeholder="Search symbols..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-gray-400 border-b border-gray-800">
                            <th
                                className="pb-2 cursor-pointer hover:text-white transition-colors"
                                onClick={() => handleSort('symbol')}
                            >
                                Symbol <SortIcon field="symbol" />
                            </th>
                            <th
                                className="pb-2 text-right cursor-pointer hover:text-white transition-colors"
                                onClick={() => handleSort('currentPrice')}
                            >
                                Price <SortIcon field="currentPrice" />
                            </th>
                            <th
                                className="pb-2 text-right cursor-pointer hover:text-white transition-colors"
                                onClick={() => handleSort('change')}
                            >
                                Change <SortIcon field="change" />
                            </th>
                            <th
                                className="pb-2 text-right cursor-pointer hover:text-white transition-colors"
                                onClick={() => handleSort('changePercent')}
                            >
                                % <SortIcon field="changePercent" />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedQuotes.map((quote) => (
                            <tr key={quote.symbol} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                                <td className="py-2.5 font-medium text-white">{quote.symbol}</td>
                                <td className="py-2.5 text-right text-white">{formatCurrency(quote.currentPrice)}</td>
                                <td className={`py-2.5 text-right ${getChangeColorClass(quote.change)}`}>
                                    {formatChange(quote.change)}
                                </td>
                                <td className={`py-2.5 text-right ${getChangeColorClass(quote.changePercent)}`}>
                                    {formatPercent(quote.changePercent)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-3 mt-auto border-t border-gray-800">
                    <span className="text-xs text-gray-400">
                        Page {currentPage} of {totalPages}
                    </span>
                    <div className="flex gap-1">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-2 py-1 text-xs bg-gray-800 rounded disabled:opacity-50 hover:bg-gray-700 transition-colors"
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-2 py-1 text-xs bg-gray-800 rounded disabled:opacity-50 hover:bg-gray-700 transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
