'use client';

import { useMarketStore } from '@/store/marketStore';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { INSTRUMENTS } from '@/types/market';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatPrice, formatPercent, formatLargeNumber } from '@/lib/utils/calculators';
import { useRef, useEffect, useState } from 'react';

export function LiveTicker() {
  const tickers = useMarketStore((state) => state.tickers);
  const wsStatus = useMarketStore((state) => state.wsStatus);
  const [flash, setFlash] = useState<Record<string, 'up' | 'down' | null>>({});
  const prevPricesRef = useRef<Record<string, number>>({});

  // Check for price changes and trigger flash
  useEffect(() => {
    Object.entries(tickers).forEach(([symbol, ticker]) => {
      const prevPrice = prevPricesRef.current[symbol];
      if (prevPrice !== undefined && prevPrice !== ticker.price) {
        const direction = ticker.price > prevPrice ? 'up' : 'down';
        setFlash((prev) => ({ ...prev, [symbol]: direction }));
        setTimeout(() => {
          setFlash((prev) => {
            const next = { ...prev };
            delete next[symbol];
            return next;
          });
        }, 300);
      }
      prevPricesRef.current[symbol] = ticker.price;
    });
  }, [tickers]);

  const getDecimals = (symbol: string) => {
    const instrument = INSTRUMENTS.find((i) => i.symbol === symbol);
    return instrument?.pipDecimals || 5;
  };

  const isConnected = wsStatus.twelveData === 'connected' || wsStatus.binance === 'connected';

  return (
    <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-slate-700">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-400" />
            Live Market Prices
          </h3>
          <Badge
            variant={isConnected ? 'default' : 'destructive'}
            className={`${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
          >
            {isConnected ? '● Live' : '● Disconnected'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INSTRUMENTS.map((instrument) => {
            const ticker = tickers[instrument.symbol];
            const isUp = ticker && ticker.change >= 0;
            const decimals = getDecimals(instrument.symbol);

            return (
              <div
                key={instrument.symbol}
                className={`p-4 rounded-lg bg-slate-800/50 border border-slate-700 transition-all duration-200 ${
                  flash[instrument.symbol] === 'up'
                    ? 'border-green-500 bg-green-500/10'
                    : flash[instrument.symbol] === 'down'
                    ? 'border-red-500 bg-red-500/10'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-400">
                    {instrument.symbol}
                  </span>
                  {ticker && (
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        isUp
                          ? 'border-green-500 text-green-400'
                          : 'border-red-500 text-red-400'
                      }`}
                    >
                      {isUp ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      )}
                      {formatPercent(ticker.changePercent)}
                    </Badge>
                  )}
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white">
                    {ticker ? formatPrice(ticker.price, decimals) : '---'}
                  </span>
                  {ticker && ticker.change !== 0 && (
                    <span
                      className={`text-sm ${
                        isUp ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {ticker.change.toFixed(decimals)}
                    </span>
                  )}
                </div>

                {ticker && (
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">Bid:</span>{' '}
                      <span className="text-slate-300">
                        {formatPrice(ticker.bid, decimals)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Ask:</span>{' '}
                      <span className="text-slate-300">
                        {formatPrice(ticker.ask, decimals)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">High:</span>{' '}
                      <span className="text-slate-300">
                        {formatPrice(ticker.high, decimals)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Low:</span>{' '}
                      <span className="text-slate-300">
                        {formatPrice(ticker.low, decimals)}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Volume:</span>{' '}
                      <span className="text-slate-300">
                        {formatLargeNumber(ticker.volume)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
