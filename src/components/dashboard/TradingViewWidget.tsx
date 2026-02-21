'use client';

import { useEffect, useRef, memo } from 'react';
import { useMarketStore } from '@/store/marketStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { INSTRUMENTS } from '@/types/market';

interface TradingViewWidgetProps {
  className?: string;
}

function TradingViewWidgetBase({ className }: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const selectedSymbol = useMarketStore((state) => state.selectedSymbol);

  // Convert symbol format for TradingView
  const getTradingViewSymbol = (symbol: string): string => {
    switch (symbol) {
      case 'EUR/USD':
        return 'FX:EURUSD';
      case 'XAU/USD':
        return 'TVC:GOLD';
      case 'BTC/USDT':
        return 'BINANCE:BTCUSDT';
      default:
        return 'FX:EURUSD';
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    // Create widget container
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    containerRef.current.appendChild(widgetContainer);

    // Create widget div
    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = 'calc(100% - 32px)';
    widgetDiv.style.width = '100%';
    widgetContainer.appendChild(widgetDiv);

    // Create copyright div
    const copyrightDiv = document.createElement('div');
    copyrightDiv.className = 'tradingview-widget-copyright';
    widgetContainer.appendChild(copyrightDiv);

    // Create script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: getTradingViewSymbol(selectedSymbol),
      interval: '60',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      backgroundColor: 'rgba(15, 23, 42, 1)',
      gridColor: 'rgba(51, 65, 85, 0.5)',
      hide_side_toolbar: false,
      allow_symbol_change: true,
      save_image: false,
      calendar: false,
      studies: ['RSI@tv-basicstudies', 'MASimple@tv-basicstudies'],
      support_host: 'https://www.tradingview.com',
    });

    widgetContainer.appendChild(script);
    widgetRef.current = widgetContainer;

    return () => {
      if (widgetRef.current && containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [selectedSymbol]);

  const selectedInstrument = INSTRUMENTS.find((i) => i.symbol === selectedSymbol);

  return (
    <Card className={`bg-slate-900 border-slate-700 ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-lg">
            {selectedInstrument?.name || 'Chart'}
          </CardTitle>
          <div className="flex gap-2">
            {INSTRUMENTS.map((instrument) => (
              <button
                key={instrument.symbol}
                onClick={() =>
                  useMarketStore.getState().setSelectedSymbol(instrument.symbol)
                }
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  selectedSymbol === instrument.symbol
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {instrument.symbol}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0" style={{ height: 'calc(100% - 60px)' }}>
        <div
          ref={containerRef}
          className="tradingview-widget-container"
          style={{ height: '100%', width: '100%' }}
        />
      </CardContent>
    </Card>
  );
}

export const TradingViewWidget = memo(TradingViewWidgetBase);
