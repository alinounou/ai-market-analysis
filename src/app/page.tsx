'use client';

import { useEffect } from 'react';
import { useMarketData } from '@/hooks/useMarketData';
import { useAIAnalysis } from '@/hooks/useAIAnalysis';
import { LiveTicker } from '@/components/dashboard/LiveTicker';
import { TradingViewWidget } from '@/components/dashboard/TradingViewWidget';
import { AISignalPanel } from '@/components/dashboard/AISignalPanel';
import { CalculatorPanel } from '@/components/calculators/CalculatorPanel';
import { SignalHistory } from '@/components/dashboard/SignalHistory';
import { useMarketStore } from '@/store/marketStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Brain,
  Activity,
  Wifi,
  WifiOff,
  RefreshCw,
  Github,
  TrendingUp,
} from 'lucide-react';

export default function Dashboard() {
  const { reconnect } = useMarketData();
  useAIAnalysis();

  const wsStatus = useMarketStore((state) => state.wsStatus);
  const tickers = useMarketStore((state) => state.tickers);
  const analyses = useMarketStore((state) => state.analyses);

  const isConnected =
    wsStatus.twelveData === 'connected' || wsStatus.binance === 'connected';

  const activeSignals = Object.values(analyses).filter((a) => a.signal).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">AI Market Analysis</h1>
                <p className="text-xs text-slate-400">Real-time Trading Intelligence</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`${
                    isConnected
                      ? 'border-green-500 text-green-400'
                      : 'border-red-500 text-red-400'
                  }`}
                >
                  {isConnected ? (
                    <Wifi className="w-3 h-3 mr-1" />
                  ) : (
                    <WifiOff className="w-3 h-3 mr-1" />
                  )}
                  {isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>

              {/* Active Signals */}
              {activeSignals > 0 && (
                <Badge className="bg-green-600 text-white">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {activeSignals} Active Signal{activeSignals > 1 ? 's' : ''}
                </Badge>
              )}

              {/* Reconnect Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={reconnect}
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reconnect
              </Button>

              {/* Version */}
              <Badge variant="outline" className="border-slate-700 text-slate-500">
                v1.0.0
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4">
        {/* Live Ticker */}
        <div className="mb-4">
          <LiveTicker />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Chart Section - Takes 2 columns */}
          <div className="lg:col-span-2 h-[600px]">
            <TradingViewWidget className="h-full" />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4">
            {/* AI Signal Panel */}
            <div className="h-[450px]">
              <AISignalPanel />
            </div>

            {/* Signal History */}
            <SignalHistory />
          </div>
        </div>

        {/* Calculator Section */}
        <div className="mt-4 h-[400px]">
          <CalculatorPanel />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 mt-8">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <div className="flex items-center gap-4">
              <span>AI Market Analysis Platform</span>
              <span>•</span>
              <span>Real-time WebSocket Data</span>
              <span>•</span>
              <span>AI-Powered Signals</span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>
                {Object.keys(tickers).length} instruments tracked
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
