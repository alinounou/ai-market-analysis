// Market Data Types
export interface Ticker {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  timestamp: number;
}

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketData {
  tickers: Record<string, Ticker>;
  candles: Record<string, Candle[]>;
  isConnected: boolean;
  lastUpdate: number;
}

export type AssetClass = 'forex' | 'crypto' | 'commodity';

export interface Instrument {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  pipDecimals: number;
  contractSize: number;
}

export const INSTRUMENTS: Instrument[] = [
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', assetClass: 'forex', pipDecimals: 4, contractSize: 100000 },
  { symbol: 'XAU/USD', name: 'Gold / US Dollar', assetClass: 'commodity', pipDecimals: 2, contractSize: 100 },
  { symbol: 'BTC/USDT', name: 'Bitcoin / Tether', assetClass: 'crypto', pipDecimals: 2, contractSize: 1 },
];

// AI Analysis Types
export type TrendDirection = 'bullish' | 'bearish' | 'neutral';

export interface TrendAnalysis {
  direction: TrendDirection;
  strength: number;
  timeframe: string;
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
}

export interface SupportResistance {
  level: number;
  type: 'support' | 'resistance';
  strength: number;
  touches: number;
  distance: number;
}

export interface BreakoutAnalysis {
  probability: number;
  direction: 'up' | 'down' | 'none';
  confidence: number;
  timeframe: string;
  volume: 'high' | 'medium' | 'low';
}

export interface TradeSignal {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  entry: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: number;
  confidence: number;
  timestamp: number;
  reason: string;
}

export interface AIAnalysis {
  symbol: string;
  trend: TrendAnalysis;
  supportResistance: SupportResistance[];
  breakout: BreakoutAnalysis;
  signal: TradeSignal | null;
  lastUpdate: number;
}

// Calculator Types
export interface PositionSizeInput {
  accountBalance: number;
  riskPercent: number;
  stopLossPips: number;
  pipValue: number;
}

export interface PositionSizeResult {
  lotSize: number;
  riskAmount: number;
  units: number;
}

export interface RiskRewardInput {
  entry: number;
  stopLoss: number;
  takeProfit: number;
}

export interface RiskRewardResult {
  riskPips: number;
  rewardPips: number;
  ratio: number;
  riskPercent: number;
  rewardPercent: number;
}

export interface PipValueInput {
  symbol: string;
  lotSize: number;
  accountCurrency: string;
}

export interface PipValueResult {
  pipValue: number;
  pipDecimals: number;
}

export interface MarginInput {
  lotSize: number;
  leverage: number;
  price: number;
  contractSize: number;
}

export interface MarginResult {
  requiredMargin: number;
  notionalValue: number;
  usedLeverage: number;
}

export interface BreakEvenInput {
  entryPrice: number;
  spread: number;
  commission: number;
}

export interface BreakEvenResult {
  breakEvenPrice: number;
  spreadCost: number;
  totalCost: number;
  pipsToBreakEven: number;
}

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface WebSocketStatus {
  twelveData: ConnectionStatus;
  binance: ConnectionStatus;
}
