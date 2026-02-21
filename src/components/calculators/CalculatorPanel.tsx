'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Calculator, DollarSign, Target, Percent, BarChart3 } from 'lucide-react';
import {
  calculatePositionSize,
  calculateRiskReward,
  calculatePipValue,
  calculateMargin,
  calculateBreakEven,
} from '@/lib/utils/calculators';
import { INSTRUMENTS } from '@/types/market';
import type {
  PositionSizeResult,
  RiskRewardResult,
  PipValueResult,
  MarginResult,
  BreakEvenResult,
} from '@/types/market';

export function CalculatorPanel() {
  // Position Size Calculator State
  const [posSizeInput, setPosSizeInput] = useState({
    accountBalance: 10000,
    riskPercent: 2,
    stopLossPips: 50,
    pipValue: 10,
  });
  const [posSizeResult, setPosSizeResult] = useState<PositionSizeResult | null>(null);

  // Risk/Reward Calculator State
  const [rrInput, setRrInput] = useState({
    entry: 1.0850,
    stopLoss: 1.08,
    takeProfit: 1.095,
  });
  const [rrResult, setRrResult] = useState<RiskRewardResult | null>(null);

  // Pip Value Calculator State
  const [pipInput, setPipInput] = useState({
    symbol: 'EUR/USD',
    lotSize: 1,
  });
  const [pipResult, setPipResult] = useState<PipValueResult | null>(null);

  // Margin Calculator State
  const [marginInput, setMarginInput] = useState({
    lotSize: 1,
    leverage: 100,
    price: 1.085,
    contractSize: 100000,
  });
  const [marginResult, setMarginResult] = useState<MarginResult | null>(null);

  // Break-Even Calculator State
  const [beInput, setBeInput] = useState({
    entryPrice: 1.085,
    spread: 0.00015,
    commission: 0,
  });
  const [beResult, setBeResult] = useState<BreakEvenResult | null>(null);

  const handlePositionSize = () => {
    const result = calculatePositionSize(posSizeInput);
    setPosSizeResult(result);
  };

  const handleRiskReward = () => {
    const result = calculateRiskReward(rrInput);
    setRrResult(result);
  };

  const handlePipValue = () => {
    const result = calculatePipValue({ ...pipInput, accountCurrency: 'USD' });
    setPipResult(result);
  };

  const handleMargin = () => {
    const result = calculateMargin(marginInput);
    setMarginResult(result);
  };

  const handleBreakEven = () => {
    const result = calculateBreakEven(beInput);
    setBeResult(result);
  };

  return (
    <Card className="bg-slate-900 border-slate-700 h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg flex items-center gap-2">
          <Calculator className="w-5 h-5 text-blue-400" />
          Trading Calculators
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="position" className="w-full">
          <TabsList className="grid grid-cols-5 gap-1 bg-slate-800 h-auto">
            <TabsTrigger
              value="position"
              className="text-xs data-[state=active]:bg-blue-600"
            >
              <BarChart3 className="w-3 h-3 mr-1" />
              Position
            </TabsTrigger>
            <TabsTrigger
              value="risk"
              className="text-xs data-[state=active]:bg-blue-600"
            >
              <Target className="w-3 h-3 mr-1" />
              R:R
            </TabsTrigger>
            <TabsTrigger
              value="pip"
              className="text-xs data-[state=active]:bg-blue-600"
            >
              <DollarSign className="w-3 h-3 mr-1" />
              Pip
            </TabsTrigger>
            <TabsTrigger
              value="margin"
              className="text-xs data-[state=active]:bg-blue-600"
            >
              <Percent className="w-3 h-3 mr-1" />
              Margin
            </TabsTrigger>
            <TabsTrigger
              value="breakeven"
              className="text-xs data-[state=active]:bg-blue-600"
            >
              <Calculator className="w-3 h-3 mr-1" />
              B/E
            </TabsTrigger>
          </TabsList>

          {/* Position Size Calculator */}
          <TabsContent value="position" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Account Balance ($)</Label>
                <Input
                  type="number"
                  value={posSizeInput.accountBalance}
                  onChange={(e) =>
                    setPosSizeInput({
                      ...posSizeInput,
                      accountBalance: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Risk %</Label>
                <Input
                  type="number"
                  value={posSizeInput.riskPercent}
                  onChange={(e) =>
                    setPosSizeInput({
                      ...posSizeInput,
                      riskPercent: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Stop Loss (pips)</Label>
                <Input
                  type="number"
                  value={posSizeInput.stopLossPips}
                  onChange={(e) =>
                    setPosSizeInput({
                      ...posSizeInput,
                      stopLossPips: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Pip Value ($)</Label>
                <Input
                  type="number"
                  value={posSizeInput.pipValue}
                  onChange={(e) =>
                    setPosSizeInput({
                      ...posSizeInput,
                      pipValue: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>
            <Button
              onClick={handlePositionSize}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Calculate Position Size
            </Button>
            {posSizeResult && (
              <div className="p-3 bg-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Lot Size:</span>
                  <span className="text-green-400 font-mono">
                    {posSizeResult.lotSize} lots
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Risk Amount:</span>
                  <span className="text-yellow-400 font-mono">
                    ${posSizeResult.riskAmount}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Units:</span>
                  <span className="text-slate-300 font-mono">
                    {posSizeResult.units.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Risk/Reward Calculator */}
          <TabsContent value="risk" className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Entry Price</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={rrInput.entry}
                  onChange={(e) =>
                    setRrInput({ ...rrInput, entry: parseFloat(e.target.value) || 0 })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Stop Loss</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={rrInput.stopLoss}
                  onChange={(e) =>
                    setRrInput({ ...rrInput, stopLoss: parseFloat(e.target.value) || 0 })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Take Profit</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={rrInput.takeProfit}
                  onChange={(e) =>
                    setRrInput({ ...rrInput, takeProfit: parseFloat(e.target.value) || 0 })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>
            <Button
              onClick={handleRiskReward}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Calculate Risk/Reward
            </Button>
            {rrResult && (
              <div className="p-3 bg-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Risk Pips:</span>
                  <span className="text-red-400 font-mono">{rrResult.riskPips}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Reward Pips:</span>
                  <span className="text-green-400 font-mono">{rrResult.rewardPips}</span>
                </div>
                <Separator className="bg-slate-700" />
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-300">Risk/Reward Ratio:</span>
                  <span className="text-blue-400 font-mono">1:{rrResult.ratio}</span>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Pip Value Calculator */}
          <TabsContent value="pip" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Symbol</Label>
                <Select
                  value={pipInput.symbol}
                  onValueChange={(v) => setPipInput({ ...pipInput, symbol: v })}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INSTRUMENTS.map((i) => (
                      <SelectItem key={i.symbol} value={i.symbol}>
                        {i.symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Lot Size</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={pipInput.lotSize}
                  onChange={(e) =>
                    setPipInput({ ...pipInput, lotSize: parseFloat(e.target.value) || 0 })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>
            <Button
              onClick={handlePipValue}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Calculate Pip Value
            </Button>
            {pipResult && (
              <div className="p-3 bg-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Pip Value:</span>
                  <span className="text-green-400 font-mono">${pipResult.pipValue}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Pip Decimals:</span>
                  <span className="text-slate-300 font-mono">{pipResult.pipDecimals}</span>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Margin Calculator */}
          <TabsContent value="margin" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Lot Size</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={marginInput.lotSize}
                  onChange={(e) =>
                    setMarginInput({
                      ...marginInput,
                      lotSize: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Leverage (1:)</Label>
                <Input
                  type="number"
                  value={marginInput.leverage}
                  onChange={(e) =>
                    setMarginInput({
                      ...marginInput,
                      leverage: parseFloat(e.target.value) || 1,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Price</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={marginInput.price}
                  onChange={(e) =>
                    setMarginInput({
                      ...marginInput,
                      price: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Contract Size</Label>
                <Input
                  type="number"
                  value={marginInput.contractSize}
                  onChange={(e) =>
                    setMarginInput({
                      ...marginInput,
                      contractSize: parseFloat(e.target.value) || 100000,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>
            <Button
              onClick={handleMargin}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Calculate Margin
            </Button>
            {marginResult && (
              <div className="p-3 bg-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Required Margin:</span>
                  <span className="text-green-400 font-mono">
                    ${marginResult.requiredMargin.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Notional Value:</span>
                  <span className="text-slate-300 font-mono">
                    ${marginResult.notionalValue.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Break-Even Calculator */}
          <TabsContent value="breakeven" className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Entry Price</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={beInput.entryPrice}
                  onChange={(e) =>
                    setBeInput({
                      ...beInput,
                      entryPrice: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Spread</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={beInput.spread}
                  onChange={(e) =>
                    setBeInput({
                      ...beInput,
                      spread: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs">Commission</Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={beInput.commission}
                  onChange={(e) =>
                    setBeInput({
                      ...beInput,
                      commission: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>
            <Button
              onClick={handleBreakEven}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Calculate Break-Even
            </Button>
            {beResult && (
              <div className="p-3 bg-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Break-Even Price:</span>
                  <span className="text-green-400 font-mono">
                    {beResult.breakEvenPrice}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total Cost:</span>
                  <span className="text-red-400 font-mono">{beResult.totalCost}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Pips to B/E:</span>
                  <span className="text-yellow-400 font-mono">
                    {beResult.pipsToBreakEven}
                  </span>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
