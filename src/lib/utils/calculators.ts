import type {
  PositionSizeInput,
  PositionSizeResult,
  RiskRewardInput,
  RiskRewardResult,
  PipValueInput,
  PipValueResult,
  MarginInput,
  MarginResult,
  BreakEvenInput,
  BreakEvenResult,
} from '@/types/market';
import { INSTRUMENTS } from '@/types/market';

// Position Size Calculator
export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult {
  const { accountBalance, riskPercent, stopLossPips, pipValue } = input;

  const riskAmount = (accountBalance * riskPercent) / 100;
  const pipValuePerLot = pipValue || 10; // Default $10 per pip for EUR/USD
  const lotSize = riskAmount / (stopLossPips * pipValuePerLot);
  const units = lotSize * 100000; // Standard lot is 100,000 units

  return {
    lotSize: Math.round(lotSize * 100) / 100,
    riskAmount: Math.round(riskAmount * 100) / 100,
    units: Math.round(units),
  };
}

// Risk/Reward Calculator
export function calculateRiskReward(input: RiskRewardInput): RiskRewardResult {
  const { entry, stopLoss, takeProfit } = input;

  const isLong = takeProfit > entry;
  const riskPips = Math.abs(entry - stopLoss);
  const rewardPips = Math.abs(takeProfit - entry);
  const ratio = rewardPips / riskPips;
  const riskPercent = (riskPips / entry) * 100;
  const rewardPercent = (rewardPips / entry) * 100;

  return {
    riskPips: Math.round(riskPips * 10000) / 10000,
    rewardPips: Math.round(rewardPips * 10000) / 10000,
    ratio: Math.round(ratio * 100) / 100,
    riskPercent: Math.round(riskPercent * 100) / 100,
    rewardPercent: Math.round(rewardPercent * 100) / 100,
  };
}

// Pip Value Calculator
export function calculatePipValue(input: PipValueInput): PipValueResult {
  const { symbol, lotSize } = input;
  const instrument = INSTRUMENTS.find((i) => i.symbol === symbol);
  const pipDecimals = instrument?.pipDecimals || 4;
  const contractSize = instrument?.contractSize || 100000;

  // Pip value = (pip / current price) * contract size * lot size
  // For pairs with USD as quote currency, pip value is fixed in USD
  const pip = Math.pow(10, -pipDecimals);

  // Simplified pip value calculation (assumes USD account)
  let pipValue: number;

  if (symbol === 'EUR/USD') {
    pipValue = pip * contractSize * lotSize; // $10 per pip per standard lot
  } else if (symbol === 'XAU/USD') {
    pipValue = pip * contractSize * lotSize; // $1 per pip per standard lot (100 oz)
  } else if (symbol === 'BTC/USDT') {
    pipValue = pip * contractSize * lotSize; // $0.01 per pip
  } else {
    pipValue = pip * contractSize * lotSize;
  }

  return {
    pipValue: Math.round(pipValue * 100) / 100,
    pipDecimals,
  };
}

// Margin Calculator
export function calculateMargin(input: MarginInput): MarginResult {
  const { lotSize, leverage, price, contractSize = 100000 } = input;

  const notionalValue = lotSize * contractSize * price;
  const requiredMargin = notionalValue / leverage;
  const usedLeverage = notionalValue / requiredMargin;

  return {
    requiredMargin: Math.round(requiredMargin * 100) / 100,
    notionalValue: Math.round(notionalValue * 100) / 100,
    usedLeverage: Math.round(usedLeverage * 100) / 100,
  };
}

// Break-even Calculator
export function calculateBreakEven(input: BreakEvenInput): BreakEvenResult {
  const { entryPrice, spread, commission } = input;

  const spreadCost = spread;
  const totalCost = spreadCost + commission;
  const breakEvenPrice = entryPrice + totalCost;
  const pipsToBreakEven = totalCost;

  return {
    breakEvenPrice: Math.round(breakEvenPrice * 100000) / 100000,
    spreadCost: Math.round(spreadCost * 100000) / 100000,
    totalCost: Math.round(totalCost * 100000) / 100000,
    pipsToBreakEven: Math.round(pipsToBreakEven * 100000) / 100000,
  };
}

// Utility: Format price
export function formatPrice(price: number, decimals: number = 5): string {
  return price.toFixed(decimals);
}

// Utility: Format percentage
export function formatPercent(value: number, decimals: number = 2): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

// Utility: Format large numbers
export function formatLargeNumber(num: number): string {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toFixed(2);
}
