import type {
  Candle,
  TrendAnalysis,
  SupportResistance,
  BreakoutAnalysis,
  TradeSignal,
  AIAnalysis,
  TrendDirection,
} from '@/types/market';

// Calculate Simple Moving Average
function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return data[data.length - 1] || 0;
  const slice = data.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

// Calculate Exponential Moving Average
function calculateEMA(data: number[], period: number): number {
  if (data.length === 0) return 0;
  const multiplier = 2 / (period + 1);
  let ema = data[0];
  for (let i = 1; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
  }
  return ema;
}

// Calculate RSI
function calculateRSI(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    if (change > 0) gains += change;
    else losses += Math.abs(change);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

// Calculate ATR (Average True Range)
function calculateATR(candles: Candle[], period: number = 14): number {
  if (candles.length < period + 1) return 0;

  const trueRanges: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i - 1].close;
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }

  return calculateSMA(trueRanges.slice(-period), period);
}

// Detect Trend
export function detectTrend(candles: Candle[], timeframe: string = '1h'): TrendAnalysis {
  const closes = candles.map((c) => c.close);

  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, Math.min(200, closes.length));
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);

  const currentPrice = closes[closes.length - 1];

  // Determine trend direction
  let direction: TrendDirection = 'neutral';
  let strength = 0;

  // Bullish conditions
  if (currentPrice > sma20 && sma20 > sma50) {
    direction = 'bullish';
    strength = Math.min(100, ((currentPrice - sma20) / sma20) * 1000 + 50);
  }
  // Bearish conditions
  else if (currentPrice < sma20 && sma20 < sma50) {
    direction = 'bearish';
    strength = Math.min(100, ((sma20 - currentPrice) / sma20) * 1000 + 50);
  }
  // Neutral
  else {
    strength = 30;
  }

  // MACD signal
  const macd = ema12 - ema26;
  if (macd > 0 && direction === 'bullish') strength = Math.min(100, strength + 10);
  else if (macd < 0 && direction === 'bearish') strength = Math.min(100, strength + 10);

  return {
    direction,
    strength: Math.round(strength),
    timeframe,
    sma20,
    sma50,
    sma200,
    ema12,
    ema26,
  };
}

// Find Support and Resistance Levels
export function findSupportResistance(candles: Candle[]): SupportResistance[] {
  if (candles.length < 20) return [];

  const levels: SupportResistance[] = [];
  const currentPrice = candles[candles.length - 1].close;
  const lookback = Math.min(100, candles.length);

  // Find pivot points (local highs and lows)
  const pivots: { price: number; type: 'high' | 'low' }[] = [];

  for (let i = 2; i < lookback - 2; i++) {
    const idx = candles.length - i;
    const candle = candles[idx];
    const prev1 = candles[idx - 1];
    const prev2 = candles[idx - 2];
    const next1 = candles[idx + 1];
    const next2 = candles[idx + 2];

    // Local high
    if (
      candle.high > prev1.high &&
      candle.high > prev2.high &&
      candle.high > next1.high &&
      candle.high > next2.high
    ) {
      pivots.push({ price: candle.high, type: 'high' });
    }

    // Local low
    if (
      candle.low < prev1.low &&
      candle.low < prev2.low &&
      candle.low < next1.low &&
      candle.low < next2.low
    ) {
      pivots.push({ price: candle.low, type: 'low' });
    }
  }

  // Group nearby levels
  const tolerance = currentPrice * 0.002; // 0.2% tolerance
  const groupedLevels: Map<number, { type: 'support' | 'resistance'; touches: number }> = new Map();

  pivots.forEach((pivot) => {
    let found = false;
    for (const [level, data] of groupedLevels) {
      if (Math.abs(level - pivot.price) < tolerance) {
        groupedLevels.set(level, {
          ...data,
          touches: data.touches + 1,
        });
        found = true;
        break;
      }
    }
    if (!found) {
      groupedLevels.set(pivot.price, {
        type: pivot.price > currentPrice ? 'resistance' : 'support',
        touches: 1,
      });
    }
  });

  // Convert to output format
  groupedLevels.forEach((data, level) => {
    const distance = ((level - currentPrice) / currentPrice) * 100;
    const strength = Math.min(100, data.touches * 20);

    levels.push({
      level,
      type: data.type,
      strength,
      touches: data.touches,
      distance: Math.abs(distance),
    });
  });

  // Sort by distance from current price
  return levels.sort((a, b) => a.distance - b.distance).slice(0, 8);
}

// Analyze Breakout Probability
export function analyzeBreakout(
  candles: Candle[],
  supportResistance: SupportResistance[]
): BreakoutAnalysis {
  if (candles.length < 20 || supportResistance.length === 0) {
    return {
      probability: 0,
      direction: 'none',
      confidence: 0,
      timeframe: '1h',
      volume: 'low',
    };
  }

  const currentPrice = candles[candles.length - 1].close;
  const atr = calculateATR(candles);
  const rsi = calculateRSI(candles.map((c) => c.close));

  // Find nearest levels
  const nearestResistance = supportResistance.find((sr) => sr.type === 'resistance');
  const nearestSupport = supportResistance.find((sr) => sr.type === 'support');

  let direction: 'up' | 'down' | 'none' = 'none';
  let probability = 0;
  let confidence = 0;

  // Check for bullish breakout
  if (nearestResistance) {
    const distanceToResistance = (nearestResistance.level - currentPrice) / currentPrice;
    if (distanceToResistance < 0.01 && rsi > 60) {
      // Within 1% of resistance and RSI bullish
      direction = 'up';
      probability = Math.min(100, 50 + rsi - 50 + nearestResistance.touches * 5);
      confidence = Math.min(100, (1 - distanceToResistance) * 100);
    }
  }

  // Check for bearish breakout
  if (nearestSupport) {
    const distanceToSupport = (currentPrice - nearestSupport.level) / currentPrice;
    if (distanceToSupport < 0.01 && rsi < 40) {
      // Within 1% of support and RSI bearish
      direction = 'down';
      probability = Math.min(100, 50 + (50 - rsi) + nearestSupport.touches * 5);
      confidence = Math.min(100, (1 - distanceToSupport) * 100);
    }
  }

  // Determine volume level based on recent volatility
  const recentVolatility = atr / currentPrice;
  const volume: 'high' | 'medium' | 'low' =
    recentVolatility > 0.01 ? 'high' : recentVolatility > 0.005 ? 'medium' : 'low';

  return {
    probability: Math.round(probability),
    direction,
    confidence: Math.round(confidence),
    timeframe: '1h',
    volume,
  };
}

// Generate Trade Signal
export function generateSignal(
  symbol: string,
  candles: Candle[],
  trend: TrendAnalysis,
  supportResistance: SupportResistance[],
  breakout: BreakoutAnalysis
): TradeSignal | null {
  if (candles.length < 50) return null;

  const currentPrice = candles[candles.length - 1].close;
  const atr = calculateATR(candles);

  let type: 'buy' | 'sell' | null = null;
  let reason = '';

  // Strong bullish trend with breakout potential
  if (trend.direction === 'bullish' && trend.strength > 60 && breakout.direction === 'up' && breakout.probability > 50) {
    type = 'buy';
    reason = `Strong bullish trend (${trend.strength}% strength) with breakout potential (${breakout.probability}% probability)`;
  }
  // Strong bearish trend with breakout potential
  else if (trend.direction === 'bearish' && trend.strength > 60 && breakout.direction === 'down' && breakout.probability > 50) {
    type = 'sell';
    reason = `Strong bearish trend (${trend.strength}% strength) with breakout potential (${breakout.probability}% probability)`;
  }
  // Trend following without breakout
  else if (trend.strength > 70) {
    type = trend.direction === 'bullish' ? 'buy' : 'sell';
    reason = `Trend following: ${trend.direction} trend with ${trend.strength}% strength`;
  }

  if (!type) return null;

  // Calculate entry, stop loss, take profit
  const entry = currentPrice;
  const stopLossDistance = atr * 2; // 2x ATR for stop loss
  const takeProfitDistance = atr * 3; // 3x ATR for take profit (1.5:1 R:R)

  const stopLoss = type === 'buy' ? entry - stopLossDistance : entry + stopLossDistance;
  const takeProfit = type === 'buy' ? entry + takeProfitDistance : entry - takeProfitDistance;
  const riskReward = takeProfitDistance / stopLossDistance;

  return {
    id: `${symbol}-${Date.now()}`,
    symbol,
    type,
    entry: Math.round(entry * 100000) / 100000,
    stopLoss: Math.round(stopLoss * 100000) / 100000,
    takeProfit: Math.round(takeProfit * 100000) / 100000,
    riskReward: Math.round(riskReward * 100) / 100,
    confidence: Math.round((trend.strength + breakout.probability) / 2),
    timestamp: Date.now(),
    reason,
  };
}

// Main AI Analysis Function
export function performAIAnalysis(symbol: string, candles: Candle[]): AIAnalysis {
  const trend = detectTrend(candles);
  const supportResistance = findSupportResistance(candles);
  const breakout = analyzeBreakout(candles, supportResistance);
  const signal = generateSignal(symbol, candles, trend, supportResistance, breakout);

  return {
    symbol,
    trend,
    supportResistance,
    breakout,
    signal,
    lastUpdate: Date.now(),
  };
}
