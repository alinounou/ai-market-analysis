'use client';

import { useEffect, useRef } from 'react';
import { useMarketStore } from '@/store/marketStore';
import { performAIAnalysis } from '@/lib/analysis/engine';
import { INSTRUMENTS } from '@/types/market';

export function useAIAnalysis() {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { candles, setAnalysis, addSignal, analyses } = useMarketStore();

  useEffect(() => {
    // Run analysis every 10 seconds
    const runAnalysis = () => {
      INSTRUMENTS.forEach((instrument) => {
        const symbolCandles = candles[instrument.symbol] || [];

        if (symbolCandles.length >= 50) {
          const analysis = performAIAnalysis(instrument.symbol, symbolCandles);
          setAnalysis(instrument.symbol, analysis);

          // Check if signal is new
          const prevAnalysis = analyses[instrument.symbol];
          if (
            analysis.signal &&
            (!prevAnalysis?.signal || prevAnalysis.signal.id !== analysis.signal.id)
          ) {
            addSignal(analysis.signal);
          }
        }
      });
    };

    // Run immediately
    runAnalysis();

    // Then run every 10 seconds
    intervalRef.current = setInterval(runAnalysis, 10000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [candles, setAnalysis, addSignal, analyses]);

  return {
    analyses: useMarketStore.getState().analyses,
  };
}
