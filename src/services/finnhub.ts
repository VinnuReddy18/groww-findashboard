import axios from 'axios';
import {
    StockQuote,
    StockCandle,
    FinnhubQuoteResponse,
    FinnhubCandleResponse,
    FinnhubSearchResponse,
    CompanyProfile,
    MarketMover,
} from '@/types';

// API Key - In production, use environment variables
const API_KEY = process.env.NEXT_PUBLIC_FINNHUB_API_KEY || 'demo';
const BASE_URL = 'https://finnhub.io/api/v1';

const api = axios.create({
    baseURL: BASE_URL,
    params: {
        token: API_KEY,
    },
});

// Cache implementation
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 30000; // 30 seconds

const getCached = <T>(key: string): T | null => {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data as T;
    }
    return null;
};

const setCache = <T>(key: string, data: T): void => {
    cache.set(key, { data, timestamp: Date.now() });
};

// Transform Finnhub quote to our format
const transformQuote = (data: FinnhubQuoteResponse, symbol: string): StockQuote => ({
    symbol,
    currentPrice: data.c,
    change: data.d,
    changePercent: data.dp,
    high: data.h,
    low: data.l,
    open: data.o,
    previousClose: data.pc,
    timestamp: data.t * 1000,
});

// Transform Finnhub candles to our format
const transformCandles = (data: FinnhubCandleResponse): StockCandle[] => {
    if (data.s !== 'ok' || !data.t) return [];

    return data.t.map((timestamp, i) => ({
        time: timestamp,
        open: data.o[i],
        high: data.h[i],
        low: data.l[i],
        close: data.c[i],
        volume: data.v[i],
    }));
};

// API Functions
export const getQuote = async (symbol: string): Promise<StockQuote> => {
    const cacheKey = `quote:${symbol}`;
    const cached = getCached<StockQuote>(cacheKey);
    if (cached) return cached;

    try {
        const { data } = await api.get<FinnhubQuoteResponse>('/quote', {
            params: { symbol },
        });
        const quote = transformQuote(data, symbol);
        setCache(cacheKey, quote);
        return quote;
    } catch (error) {
        console.error(`Error fetching quote for ${symbol}:`, error);
        throw error;
    }
};

export const getMultipleQuotes = async (symbols: string[]): Promise<StockQuote[]> => {
    const quotes = await Promise.all(
        symbols.map(async (symbol) => {
            try {
                return await getQuote(symbol);
            } catch {
                return null;
            }
        })
    );
    return quotes.filter((q): q is StockQuote => q !== null);
};

export const getCandles = async (
    symbol: string,
    resolution: string,
    from: number,
    to: number
): Promise<StockCandle[]> => {
    const cacheKey = `candles:${symbol}:${resolution}:${from}:${to}`;
    const cached = getCached<StockCandle[]>(cacheKey);
    if (cached) return cached;

    try {
        const { data } = await api.get<FinnhubCandleResponse>('/stock/candle', {
            params: { symbol, resolution, from, to },
        });
        const candles = transformCandles(data);
        setCache(cacheKey, candles);
        return candles;
    } catch (error) {
        console.error(`Error fetching candles for ${symbol}:`, error);
        throw error;
    }
};

export const searchSymbols = async (query: string): Promise<FinnhubSearchResponse['result']> => {
    const cacheKey = `search:${query}`;
    const cached = getCached<FinnhubSearchResponse['result']>(cacheKey);
    if (cached) return cached;

    try {
        const { data } = await api.get<FinnhubSearchResponse>('/search', {
            params: { q: query },
        });
        setCache(cacheKey, data.result);
        return data.result;
    } catch (error) {
        console.error(`Error searching for ${query}:`, error);
        throw error;
    }
};

export const getCompanyProfile = async (symbol: string): Promise<CompanyProfile | null> => {
    const cacheKey = `profile:${symbol}`;
    const cached = getCached<CompanyProfile>(cacheKey);
    if (cached) return cached;

    try {
        const { data } = await api.get('/stock/profile2', {
            params: { symbol },
        });
        if (!data || !data.name) return null;

        const profile: CompanyProfile = {
            symbol: data.ticker,
            name: data.name,
            exchange: data.exchange,
            industry: data.finnhubIndustry,
            logo: data.logo,
            weburl: data.weburl,
            marketCapitalization: data.marketCapitalization,
        };
        setCache(cacheKey, profile);
        return profile;
    } catch (error) {
        console.error(`Error fetching profile for ${symbol}:`, error);
        return null;
    }
};

// Mock market movers (Finnhub requires premium for this)
export const getMarketMovers = async (type: 'gainers' | 'losers'): Promise<MarketMover[]> => {
    // Using common US stocks as mock data
    const mockSymbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'META', 'TSLA', 'NVDA', 'AMD'];
    const quotes = await getMultipleQuotes(mockSymbols);

    const sorted = quotes.sort((a, b) =>
        type === 'gainers'
            ? b.changePercent - a.changePercent
            : a.changePercent - b.changePercent
    );

    return sorted.slice(0, 5).map(q => ({
        symbol: q.symbol,
        name: q.symbol, // Would need profile lookup for actual name
        price: q.currentPrice,
        change: q.change,
        changePercent: q.changePercent,
    }));
};

// Utility to get candles for different intervals
export const getCandlesByInterval = async (
    symbol: string,
    interval: '1D' | '1W' | '1M' | '3M' | '1Y'
): Promise<StockCandle[]> => {
    const now = Math.floor(Date.now() / 1000);
    let from: number;
    let resolution: string;

    switch (interval) {
        case '1D':
            from = now - 24 * 60 * 60;
            resolution = '5'; // 5 minute candles
            break;
        case '1W':
            from = now - 7 * 24 * 60 * 60;
            resolution = '60'; // 1 hour candles
            break;
        case '1M':
            from = now - 30 * 24 * 60 * 60;
            resolution = 'D'; // Daily candles
            break;
        case '3M':
            from = now - 90 * 24 * 60 * 60;
            resolution = 'D';
            break;
        case '1Y':
            from = now - 365 * 24 * 60 * 60;
            resolution = 'W'; // Weekly candles
            break;
        default:
            from = now - 30 * 24 * 60 * 60;
            resolution = 'D';
    }

    return getCandles(symbol, resolution, from, now);
};

// Export cache utilities
export const clearCache = (): void => {
    cache.clear();
};

export const getCacheSize = (): number => {
    return cache.size;
};
