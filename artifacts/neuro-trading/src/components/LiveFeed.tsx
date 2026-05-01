import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Trade {
  id: number;
  asset: string;
  action: 'BUY' | 'SELL';
  profit: number;
  time: string;
}

const ASSETS = ['BTC/EUR', 'ETH/EUR', 'DAX 40', 'EUR/USD', 'AAPL', 'TSLA', 'GOLD'];

export const LiveFeed = () => {
  const { t } = useI18n();
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    // Initial trades
    const initial = Array.from({ length: 5 }).map((_, i) => generateRandomTrade(i));
    setTrades(initial);

    // Simulate live feed
    const interval = setInterval(() => {
      setTrades(prev => {
        const newTrade = generateRandomTrade(Date.now());
        return [newTrade, ...prev].slice(0, 5);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  function generateRandomTrade(id: number): Trade {
    const isWin = Math.random() > 0.1; // 90% win rate simulation
    const baseProfit = Math.floor(Math.random() * 500) + 50;
    
    return {
      id,
      asset: ASSETS[Math.floor(Math.random() * ASSETS.length)],
      action: Math.random() > 0.5 ? 'BUY' : 'SELL',
      profit: isWin ? baseProfit : -baseProfit / 2,
      time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
  }

  return (
    <section className="py-24 bg-background overflow-hidden relative">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold">{t('feed.title')}</h2>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            <span className="text-sm font-medium text-primary uppercase tracking-widest">{t('feed.live')}</span>
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="grid grid-cols-4 p-4 border-b border-white/5 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-white/5">
            <div>{t('feed.asset')}</div>
            <div>{t('feed.action')}</div>
            <div className="text-right">{t('feed.profit')}</div>
            <div className="text-right">{t('feed.time')}</div>
          </div>
          
          <div className="flex flex-col relative h-[300px]">
            <AnimatePresence initial={false}>
              {trades.map((trade) => (
                <motion.div
                  key={trade.id}
                  initial={{ opacity: 0, y: -20, backgroundColor: 'hsl(45 92% 55% / 0.18)' }}
                  animate={{ opacity: 1, y: 0, backgroundColor: 'rgba(0,0,0,0)' }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  className="grid grid-cols-4 p-4 border-b border-white/5 items-center hover:bg-white/5 transition-colors absolute w-full"
                  style={{ top: `${trades.indexOf(trade) * 60}px` }}
                >
                  <div className="font-bold text-white">{trade.asset}</div>
                  <div>
                    {trade.action === 'BUY' ? (
                      <span className="inline-flex items-center gap-1 text-green-400 text-xs font-bold px-2 py-1 bg-green-400/10 rounded">
                        <ArrowUpRight className="w-3 h-3" /> {t('feed.buy')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-destructive text-xs font-bold px-2 py-1 bg-destructive/10 rounded">
                        <ArrowDownRight className="w-3 h-3" /> {t('feed.sell')}
                      </span>
                    )}
                  </div>
                  <div className={`text-right font-bold ${trade.profit > 0 ? 'text-green-400' : 'text-destructive'}`}>
                    {trade.profit > 0 ? '+' : ''}€{Math.abs(trade.profit).toLocaleString('de-DE')}
                  </div>
                  <div className="text-right text-muted-foreground font-mono text-sm">
                    {trade.time}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
