'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ticker, Candle, AIAnalysis, ConnectionStatus, WebSocketStatus } from '@/types/market';

interface MarketState {
  // Tickers
  tickers: Record<string, Ticker>;
  setTicker: (symbol: string, ticker: Ticker) => void;

  // Candles (last 1000 per symbol)
  candles: Record<string, Candle[]>;
  addCandle: (symbol: string, candle: Candle) => void;
  setCandles: (symbol: string, candles: Candle[]) => void;

  // Connection Status
  wsStatus: WebSocketStatus;
  setWsStatus: (provider: keyof WebSocketStatus, status: ConnectionStatus) => void;

  // AI Analysis
  analyses: Record<string, AIAnalysis>;
  setAnalysis: (symbol: string, analysis: AIAnalysis) => void;

  // Selected Symbol
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;

  // Historical signals
  signals: AIAnalysis['signal'][];
  addSignal: (signal: AIAnalysis['signal']) => void;

  // Last update timestamp
  lastUpdate: number;
}

const MAX_CANDLES = 1000;
const MAX_SIGNALS = 50;

export const useMarketStore = create<MarketState>()(
  persist(
    (set, get) => ({
      tickers: {},
      setTicker: (symbol, ticker) =>
        set((state) => ({
          tickers: { ...state.tickers, [symbol]: ticker },
          lastUpdate: Date.now(),
        })),

      candles: {},
      addCandle: (symbol, candle) =>
        set((state) => {
          const existing = state.candles[symbol] || [];
          const updated = [...existing, candle].slice(-MAX_CANDLES);
          return {
            candles: { ...state.candles, [symbol]: updated },
          };
        }),
      setCandles: (symbol, candles) =>
        set((state) => ({
          candles: { ...state.candles, [symbol]: candles.slice(-MAX_CANDLES) },
        })),

      wsStatus: {
        twelveData: 'disconnected',
        binance: 'disconnected',
      },
      setWsStatus: (provider, status) =>
        set((state) => ({
          wsStatus: { ...state.wsStatus, [provider]: status },
        })),

      analyses: {},
      setAnalysis: (symbol, analysis) =>
        set((state) => ({
          analyses: { ...state.analyses, [symbol]: analysis },
        })),

      selectedSymbol: 'EUR/USD',
      setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

      signals: [],
      addSignal: (signal) =>
        set((state) => ({
          signals: signal ? [signal, ...state.signals].slice(0, MAX_SIGNALS) : state.signals,
        })),
      
      lastUpdate: Date.now(),
    }),
    {
      name: 'market-data-storage',
      partialize: (state) => ({
        candles: state.candles,
        signals: state.signals,
      }),
    }
  )
);

// Selectors
export const selectTicker = (symbol: string) => (state: MarketState) => state.tickers[symbol];
export const selectCandles = (symbol: string) => (state: MarketState) => state.candles[symbol] || [];
export const selectAnalysis = (symbol: string) => (state: MarketState) => state.analyses[symbol];
export const selectIsConnected = (state: MarketState) =>
  state.wsStatus.twelveData === 'connected' || state.wsStatus.binance === 'connected';
