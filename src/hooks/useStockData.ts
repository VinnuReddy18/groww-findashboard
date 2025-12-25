'use client';

import useSWR from 'swr';
import { getQuote, getMultipleQuotes, getCandlesByInterval, searchSymbols, getMarketMovers } from '@/services/finnhub';
import { StockQuote, StockCandle, ChartInterval, FinnhubSearchResult, MarketMover } from '@/types';

// SWR fetcher wrappers
export const useStockQuote = (symbol: string | undefined, refreshInterval = 30000) => {
    return useSWR<StockQuote>(
        symbol ? `quote:${symbol}` : null,
        () => getQuote(symbol!),
        {
            refreshInterval,
            revalidateOnFocus: false,
            dedupingInterval: 5000,
        }
    );
};

export const useMultipleQuotes = (symbols: string[], refreshInterval = 30000) => {
    return useSWR<StockQuote[]>(
        symbols.length > 0 ? `quotes:${symbols.join(',')}` : null,
        () => getMultipleQuotes(symbols),
        {
            refreshInterval,
            revalidateOnFocus: false,
            dedupingInterval: 5000,
        }
    );
};

export const useStockCandles = (
    symbol: string | undefined,
    interval: ChartInterval = '1M',
    refreshInterval = 60000
) => {
    return useSWR<StockCandle[]>(
        symbol ? `candles:${symbol}:${interval}` : null,
        () => getCandlesByInterval(symbol!, interval),
        {
            refreshInterval,
            revalidateOnFocus: false,
            dedupingInterval: 10000,
        }
    );
};

export const useSymbolSearch = (query: string) => {
    return useSWR<FinnhubSearchResult[]>(
        query.length >= 1 ? `search:${query}` : null,
        () => searchSymbols(query),
        {
            revalidateOnFocus: false,
            dedupingInterval: 30000,
        }
    );
};

export const useMarketMovers = (type: 'gainers' | 'losers', refreshInterval = 60000) => {
    return useSWR<MarketMover[]>(
        `movers:${type}`,
        () => getMarketMovers(type),
        {
            refreshInterval,
            revalidateOnFocus: false,
            dedupingInterval: 30000,
        }
    );
};
