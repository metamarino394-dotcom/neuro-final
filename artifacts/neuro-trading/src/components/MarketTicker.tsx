import React, { useEffect, useState, useRef } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface TickerItem {
  symbol: string;
  price: number;
  change: number;
}

const SEED: TickerItem[] = [
  { symbol: 'BTC/USD', price: 67420.5, change: 2.34 },
  { symbol: 'ETH/USD', price: 3582.1, change: 1.87 },
  { symbol: 'EUR/USD', price: 1.0867, change: -0.42 },
  { symbol: 'GBP/JPY', price: 195.42, change: 0.31 },
  { symbol: 'DAX', price: 18420, change: 1.12 },
  { symbol: 'S&P 500', price: 5687.3, change: 0.78 },
  { symbol: 'NVDA', price: 942.1, change: 3.45 },
  { symbol: 'TSLA', price: 248.7, change: -1.23 },
  { symbol: 'AAPL', price: 232.4, change: 0.94 },
  { symbol: 'GOLD', price: 2748.2, change: 0.56 },
  { symbol: 'OIL', price: 78.4, change: -0.87 },
  { symbol: 'SAP', price: 218.3, change: 1.42 },
  { symbol: 'BMW', price: 84.2, change: -0.34 },
  { symbol: 'SOL/USD', price: 187.3, change: 4.21 },
  { symbol: 'XAU/USD', price: 2748.5, change: 0.61 },
  { symbol: 'NASDAQ', price: 18432, change: 1.04 },
];

export const MarketTicker = () => {
  const [items, setItems] = useState(SEED);

  useEffect(() => {
    const id = setInterval(() => {
      setItems((prev) =>
        prev.map((it) => {
          const drift = (Math.random() - 0.5) * 0.4;
          const newChange = +(it.change + drift).toFixed(2);
          const newPrice = +(it.price * (1 + drift / 200)).toFixed(it.price > 1000 ? 1 : 4);
          return { ...it, price: newPrice, change: Math.max(-9.99, Math.min(9.99, newChange)) };
        }),
      );
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const repeated = [...items, ...items];

  return (
    <div className="relative bg-gradient-to-r from-black via-gold/[0.03] to-black border-y border-gold/20 py-3 overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

      <div className="ticker-track flex gap-8 whitespace-nowrap">
        {repeated.map((it, idx) => {
          const positive = it.change >= 0;
          return (
            <div key={`${it.symbol}-${idx}`} className="flex items-center gap-2 text-sm font-mono shrink-0">
              <span className="text-white font-bold tracking-wider">{it.symbol}</span>
              <span className="text-white/80 tabular-nums">
                {it.price.toLocaleString('de-DE', { maximumFractionDigits: 4 })}
              </span>
              <span
                className={`flex items-center gap-0.5 tabular-nums ${
                  positive ? 'text-success' : 'text-destructive'
                }`}
              >
                {positive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {positive ? '+' : ''}
                {it.change.toFixed(2)}%
              </span>
              <span className="text-gold/30 ml-2">·</span>
            </div>
          );
        })}
      </div>

      <style>{`
        .ticker-track {
          animation: ticker-scroll 60s linear infinite;
          width: max-content;
        }
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
