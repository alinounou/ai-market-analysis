'use client';

import { useMarketStore } from '@/store/marketStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, TrendingUp, TrendingDown } from 'lucide-react';
import { formatPrice } from '@/lib/utils/calculators';
import { INSTRUMENTS } from '@/types/market';

export function SignalHistory() {
  const signals = useMarketStore((state) => state.signals);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDecimals = (symbol: string) => {
    return INSTRUMENTS.find((i) => i.symbol === symbol)?.pipDecimals || 5;
  };

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg flex items-center gap-2">
          <History className="w-5 h-5 text-orange-400" />
          Signal History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px]">
          {signals.length > 0 ? (
            <div className="space-y-2">
              {signals.slice(0, 10).map((signal) => (
                <div
                  key={signal?.id}
                  className="p-3 bg-slate-800 rounded-lg flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded ${
                        signal?.type === 'buy' ? 'bg-green-600' : 'bg-red-600'
                      }`}
                    >
                      {signal?.type === 'buy' ? (
                        <TrendingUp className="w-4 h-4 text-white" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">
                          {signal?.symbol}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            signal?.type === 'buy'
                              ? 'border-green-500 text-green-400'
                              : 'border-red-500 text-red-400'
                          }`}
                        >
                          {signal?.type?.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {formatTime(signal?.timestamp || 0)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-mono text-sm">
                      {formatPrice(signal?.entry || 0, getDecimals(signal?.symbol || ''))}
                    </div>
                    <div className="text-xs text-slate-400">
                      R:R 1:{signal?.riskReward}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <History className="w-8 h-8 mb-2" />
              <p className="text-sm">No signals yet</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
