'use client';

import { useEffect, useRef } from 'react';
import { useMarketStore } from '@/store/marketStore';
import type { Ticker, Candle } from '@/types/market';

const TWELVE_DATA_WS_URL = 'wss://ws.twelvedata.com/v1/realtime';
const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws/btcusdt@ticker';
const TWELVE_DATA_API_KEY = '75f125b1d3-2dd5520402-tastzs';

// Twelve Data symbols
const TWELVE_DATA_SYMBOLS = ['EUR/USD', 'XAU/USD'];

export function useMarketData() {
  const twelveDataWsRef = useRef<WebSocket | null>(null);
  const binanceWsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initializedRef = useRef(false);

  const setTicker = useMarketStore((state) => state.setTicker);
  const setWsStatus = useMarketStore((state) => state.setWsStatus);
  const addCandle = useMarketStore((state) => state.addCandle);
  const setCandles = useMarketStore((state) => state.setCandles);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Fetch initial historical data
    const fetchInitialData = async () => {
      try {
        for (const symbol of TWELVE_DATA_SYMBOLS) {
          const response = await fetch(
            `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=1h&outputsize=200&apikey=${TWELVE_DATA_API_KEY}`
          );
          const data = await response.json();

          if (data.values) {
            const candlesData: Candle[] = data.values.map((v: { datetime: string; open: string; high: string; low: string; close: string; volume: string }) => ({
              timestamp: new Date(v.datetime).getTime(),
              open: parseFloat(v.open),
              high: parseFloat(v.high),
              low: parseFloat(v.low),
              close: parseFloat(v.close),
              volume: parseFloat(v.volume) || 0,
            })).reverse();

            setCandles(symbol, candlesData);
          }
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };

    // Schedule reconnection
    const scheduleReconnect = () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(() => {
        connectTwelveData();
        connectBinance();
      }, 5000);
    };

    // Connect to Twelve Data WebSocket
    const connectTwelveData = () => {
      if (twelveDataWsRef.current?.readyState === WebSocket.OPEN) return;

      setWsStatus('twelveData', 'connecting');

      try {
        const ws = new WebSocket(TWELVE_DATA_WS_URL);

        ws.onopen = () => {
          console.log('Twelve Data WebSocket connected');
          setWsStatus('twelveData', 'connected');

          TWELVE_DATA_SYMBOLS.forEach((symbol) => {
            ws.send(
              JSON.stringify({
                action: 'subscribe',
                params: {
                  symbols: symbol,
                  apikey: TWELVE_DATA_API_KEY,
                },
              })
            );
          });
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.event === 'price') {
              const symbol = data.symbol;
              const price = parseFloat(data.price);
              const timestamp = data.timestamp || Date.now();

              const ticker: Ticker = {
                symbol,
                price,
                bid: price - 0.00005,
                ask: price + 0.00005,
                change: data.change || 0,
                changePercent: data.changepct || 0,
                high: data.high || price,
                low: data.low || price,
                volume: data.volume || 0,
                timestamp,
              };

              setTicker(symbol, ticker);

              const state = useMarketStore.getState();
              const existingCandles = state.candles[symbol] || [];
              const lastCandle = existingCandles[existingCandles.length - 1];

              if (lastCandle) {
                const timeDiff = timestamp - lastCandle.timestamp;
                if (timeDiff > 60000) {
                  addCandle(symbol, {
                    timestamp,
                    open: price,
                    high: price,
                    low: price,
                    close: price,
                    volume: ticker.volume,
                  });
                } else {
                  const updatedCandle: Candle = {
                    ...lastCandle,
                    high: Math.max(lastCandle.high, price),
                    low: Math.min(lastCandle.low, price),
                    close: price,
                    volume: lastCandle.volume + ticker.volume,
                  };
                  const updatedCandles = [...existingCandles];
                  updatedCandles[updatedCandles.length - 1] = updatedCandle;
                  setCandles(symbol, updatedCandles);
                }
              } else {
                addCandle(symbol, {
                  timestamp,
                  open: price,
                  high: price,
                  low: price,
                  close: price,
                  volume: ticker.volume,
                });
              }
            }
          } catch (error) {
            console.error('Error parsing Twelve Data message:', error);
          }
        };

        ws.onclose = () => {
          console.log('Twelve Data WebSocket disconnected');
          setWsStatus('twelveData', 'disconnected');
          scheduleReconnect();
        };

        ws.onerror = (error) => {
          console.error('Twelve Data WebSocket error:', error);
          setWsStatus('twelveData', 'error');
        };

        twelveDataWsRef.current = ws;
      } catch (error) {
        console.error('Failed to connect Twelve Data:', error);
        setWsStatus('twelveData', 'error');
      }
    };

    // Connect to Binance WebSocket
    const connectBinance = () => {
      if (binanceWsRef.current?.readyState === WebSocket.OPEN) return;

      setWsStatus('binance', 'connecting');

      try {
        const ws = new WebSocket(BINANCE_WS_URL);

        ws.onopen = () => {
          console.log('Binance WebSocket connected');
          setWsStatus('binance', 'connected');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            const price = parseFloat(data.c);
            const timestamp = Date.now();

            const ticker: Ticker = {
              symbol: 'BTC/USDT',
              price,
              bid: parseFloat(data.b),
              ask: parseFloat(data.a),
              change: parseFloat(data.p),
              changePercent: parseFloat(data.P),
              high: parseFloat(data.h),
              low: parseFloat(data.l),
              volume: parseFloat(data.v),
              timestamp,
            };

            setTicker('BTC/USDT', ticker);

            const state = useMarketStore.getState();
            const existingCandles = state.candles['BTC/USDT'] || [];
            const lastCandle = existingCandles[existingCandles.length - 1];

            if (lastCandle) {
              const timeDiff = timestamp - lastCandle.timestamp;
              if (timeDiff > 60000) {
                addCandle('BTC/USDT', {
                  timestamp,
                  open: price,
                  high: price,
                  low: price,
                  close: price,
                  volume: ticker.volume,
                });
              } else {
                const updatedCandle: Candle = {
                  ...lastCandle,
                  high: Math.max(lastCandle.high, price),
                  low: Math.min(lastCandle.low, price),
                  close: price,
                  volume: lastCandle.volume + ticker.volume,
                };
                const updatedCandles = [...existingCandles];
                updatedCandles[updatedCandles.length - 1] = updatedCandle;
                setCandles('BTC/USDT', updatedCandles);
              }
            } else {
              addCandle('BTC/USDT', {
                timestamp,
                open: price,
                high: price,
                low: price,
                close: price,
                volume: ticker.volume,
              });
            }
          } catch (error) {
            console.error('Error parsing Binance message:', error);
          }
        };

        ws.onclose = () => {
          console.log('Binance WebSocket disconnected');
          setWsStatus('binance', 'disconnected');
          scheduleReconnect();
        };

        ws.onerror = (error) => {
          console.error('Binance WebSocket error:', error);
          setWsStatus('binance', 'error');
        };

        binanceWsRef.current = ws;
      } catch (error) {
        console.error('Failed to connect Binance:', error);
        setWsStatus('binance', 'error');
      }
    };

    // Initialize
    fetchInitialData();
    connectTwelveData();
    connectBinance();

    // Cleanup
    return () => {
      if (twelveDataWsRef.current) {
        twelveDataWsRef.current.close();
      }
      if (binanceWsRef.current) {
        binanceWsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [setTicker, setWsStatus, addCandle, setCandles]);

  return {
    reconnect: () => {
      // Force reconnect by closing and reopening
      if (twelveDataWsRef.current) {
        twelveDataWsRef.current.close();
      }
      if (binanceWsRef.current) {
        binanceWsRef.current.close();
      }
      initializedRef.current = false;
    },
  };
}
