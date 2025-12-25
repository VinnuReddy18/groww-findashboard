// Stock and Financial Data Types

export interface StockQuote {
    symbol: string;
    name?: string;
    currentPrice: number;
    change: number;
    changePercent: number;
    high: number;
    low: number;
    open: number;
    previousClose: number;
    volume?: number;
    marketCap?: number;
    timestamp: number;
}

export interface StockCandle {
    time: number; // Unix timestamp
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface MarketMover {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
}

export interface WatchlistItem {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    addedAt: number;
}

export interface FinancialMetric {
    label: string;
    value: string | number;
    change?: number;
    format?: 'currency' | 'percentage' | 'number';
}

export interface CompanyProfile {
    symbol: string;
    name: string;
    exchange: string;
    industry: string;
    logo?: string;
    weburl?: string;
    marketCapitalization: number;
}

// API Response types
export interface FinnhubQuoteResponse {
    c: number;  // Current price
    d: number;  // Change
    dp: number; // Percent change
    h: number;  // High
    l: number;  // Low
    o: number;  // Open
    pc: number; // Previous close
    t: number;  // Timestamp
}

export interface FinnhubCandleResponse {
    c: number[]; // Close prices
    h: number[]; // High prices
    l: number[]; // Low prices
    o: number[]; // Open prices
    s: string;   // Status
    t: number[]; // Timestamps
    v: number[]; // Volume
}

export interface FinnhubSearchResult {
    description: string;
    displaySymbol: string;
    symbol: string;
    type: string;
}

export interface FinnhubSearchResponse {
    count: number;
    result: FinnhubSearchResult[];
}
