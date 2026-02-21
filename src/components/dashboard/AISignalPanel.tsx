'use client';

import { useMarketStore } from '@/store/marketStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { INSTRUMENTS } from '@/types/market';
import {
  TrendingUp,
  TrendingDown,
  Target,
  ShieldAlert,
  Brain,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils/calculators';

export function AISignalPanel() {
  const selectedSymbol = useMarketStore((state) => state.selectedSymbol);
  const analysis = useMarketStore((state) => state.analyses[selectedSymbol]);
  const tickers = useMarketStore((state) => state.tickers);
  const signals = useMarketStore((state) => state.signals);

  const ticker = tickers[selectedSymbol];
  const currentAnalysis = analysis;
  const decimals = INSTRUMENTS.find((i) => i.symbol === selectedSymbol)?.pipDecimals || 5;

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'bullish':
        return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'bearish':
        return <TrendingDown className="w-5 h-5 text-red-400" />;
      default:
        return <Activity className="w-5 h-5 text-yellow-400" />;
    }
  };

  const getTrendColor = (direction: string) => {
    switch (direction) {
      case 'bullish':
        return 'text-green-400';
      case 'bearish':
        return 'text-red-400';
      default:
        return 'text-yellow-400';
    }
  };

  return (
    <Card className="bg-slate-900 border-slate-700 h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-400" />
          AI Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Trend Analysis */}
        {currentAnalysis && (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Trend Direction</span>
                <div className="flex items-center gap-2">
                  {getTrendIcon(currentAnalysis.trend.direction)}
                  <span
                    className={`font-medium capitalize ${getTrendColor(
                      currentAnalysis.trend.direction
                    )}`}
                  >
                    {currentAnalysis.trend.direction}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Strength</span>
                  <span className="text-slate-300">{currentAnalysis.trend.strength}%</span>
                </div>
                <Progress
                  value={currentAnalysis.trend.strength}
                  className="h-2"
                />
              </div>
            </div>

            <Separator className="bg-slate-700" />

            {/* Moving Averages */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-slate-800 rounded">
                <span className="text-slate-500">SMA 20</span>
                <div className="text-slate-300 font-mono">
                  {formatPrice(currentAnalysis.trend.sma20, decimals)}
                </div>
              </div>
              <div className="p-2 bg-slate-800 rounded">
                <span className="text-slate-500">SMA 50</span>
                <div className="text-slate-300 font-mono">
                  {formatPrice(currentAnalysis.trend.sma50, decimals)}
                </div>
              </div>
              <div className="p-2 bg-slate-800 rounded">
                <span className="text-slate-500">EMA 12</span>
                <div className="text-slate-300 font-mono">
                  {formatPrice(currentAnalysis.trend.ema12, decimals)}
                </div>
              </div>
              <div className="p-2 bg-slate-800 rounded">
                <span className="text-slate-500">EMA 26</span>
                <div className="text-slate-300 font-mono">
                  {formatPrice(currentAnalysis.trend.ema26, decimals)}
                </div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            {/* Support & Resistance */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-slate-300">Support & Resistance</h4>
              <div className="space-y-1">
                {currentAnalysis.supportResistance.slice(0, 4).map((sr, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-slate-800 rounded text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          sr.type === 'support' ? 'bg-green-400' : 'bg-red-400'
                        }`}
                      />
                      <span className="text-slate-400 capitalize">{sr.type}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-slate-300 font-mono">
                        {formatPrice(sr.level, decimals)}
                      </div>
                      <div className="text-slate-500">{sr.touches} touches</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator className="bg-slate-700" />

            {/* Breakout Analysis */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-slate-300">Breakout Probability</h4>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Probability</span>
                <div className="flex items-center gap-2">
                  <Progress
                    value={currentAnalysis.breakout.probability}
                    className="w-20 h-2"
                  />
                  <span className="text-slate-300 text-sm">
                    {currentAnalysis.breakout.probability}%
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Direction</span>
                <Badge
                  variant="outline"
                  className={
                    currentAnalysis.breakout.direction === 'up'
                      ? 'border-green-500 text-green-400'
                      : currentAnalysis.breakout.direction === 'down'
                      ? 'border-red-500 text-red-400'
                      : 'border-slate-500 text-slate-400'
                  }
                >
                  {currentAnalysis.breakout.direction === 'up' ? (
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                  ) : currentAnalysis.breakout.direction === 'down' ? (
                    <ArrowDownRight className="w-3 h-3 mr-1" />
                  ) : null}
                  {currentAnalysis.breakout.direction || 'None'}
                </Badge>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            {/* Trade Signal */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                AI Trade Signal
              </h4>
              {currentAnalysis.signal ? (
                <div className="p-3 bg-slate-800 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge
                      className={`${
                        currentAnalysis.signal.type === 'buy'
                          ? 'bg-green-600'
                          : 'bg-red-600'
                      }`}
                    >
                      {currentAnalysis.signal.type.toUpperCase()}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-400 text-xs">Confidence:</span>
                      <Badge variant="outline">{currentAnalysis.signal.confidence}%</Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 bg-slate-700 rounded">
                      <div className="text-slate-500">Entry</div>
                      <div className="text-white font-mono">
                        {formatPrice(currentAnalysis.signal.entry, decimals)}
                      </div>
                    </div>
                    <div className="text-center p-2 bg-red-900/30 rounded border border-red-800">
                      <div className="text-red-400">Stop Loss</div>
                      <div className="text-white font-mono">
                        {formatPrice(currentAnalysis.signal.stopLoss, decimals)}
                      </div>
                    </div>
                    <div className="text-center p-2 bg-green-900/30 rounded border border-green-800">
                      <div className="text-green-400">Take Profit</div>
                      <div className="text-white font-mono">
                        {formatPrice(currentAnalysis.signal.takeProfit, decimals)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Risk/Reward</span>
                    <span className="text-green-400 font-medium">
                      1:{currentAnalysis.signal.riskReward}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 italic">
                    {currentAnalysis.signal.reason}
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-800 rounded-lg text-center">
                  <AlertTriangle className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">
                    No active signal. Waiting for market conditions.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {!currentAnalysis && (
          <div className="p-4 bg-slate-800 rounded-lg text-center">
            <Activity className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-pulse" />
            <p className="text-slate-400 text-sm">
              Collecting market data for analysis...
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
