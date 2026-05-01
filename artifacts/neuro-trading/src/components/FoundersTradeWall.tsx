import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award, ArrowUpRight, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const TRADES = [
  { user: 'trader_***847', flag: '🇩🇪', asset: 'TSLA Put', profit: 127430, duration: '14s', tier: 'Elite' },
  { user: 'whale_***231', flag: '🇨🇭', asset: 'BTC Long', profit: 89200, duration: '4m', tier: 'Elite' },
  { user: 'alpha_***092', flag: '🇦🇹', asset: 'NVDA Call', profit: 64800, duration: '2m', tier: 'Pro' },
  { user: 'sigma_***415', flag: '🇩🇪', asset: 'EUR/JPY', profit: 42100, duration: '38s', tier: 'Pro' },
  { user: 'delta_***667', flag: '🇮🇹', asset: 'GOLD Long', profit: 38900, duration: '6m', tier: 'Elite' },
  { user: 'omega_***123', flag: '🇫🇷', asset: 'DAX Short', profit: 33200, duration: '1m', tier: 'Pro' },
];

export const FoundersTradeWall = () => {
  const { t } = useI18n();
  const [trades, setTrades] = useState(TRADES);

  useEffect(() => {
    const id = setInterval(() => {
      setTrades((prev) =>
        prev.map((t) => ({
          ...t,
          profit: Math.max(1000, t.profit + Math.floor((Math.random() - 0.4) * 300)),
        })),
      );
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Trophy className="w-3.5 h-3.5" />
            <span>{t('tradeWall.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('tradeWall.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('tradeWall.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trades.map((trade, i) => (
            <motion.div
              key={trade.user}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl p-5 hover:border-gold/50 transition-all group overflow-hidden"
            >
              {/* Glow on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-gold/0 via-gold/0 to-gold/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

              <div className="relative flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="text-2xl">{trade.flag}</div>
                  <div>
                    <div className="text-sm font-mono text-white/80 font-bold">{trade.user}</div>
                    <div
                      className={`text-[9px] font-mono uppercase tracking-wider mt-0.5 inline-block px-1.5 py-0.5 rounded ${
                        trade.tier === 'Elite' ? 'bg-gold/20 text-gold' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {trade.tier === 'Elite' && <Sparkles className="w-2.5 h-2.5 inline mr-0.5" />}
                      {trade.tier}
                    </div>
                  </div>
                </div>
                <Award className="w-5 h-5 text-gold/40 group-hover:text-gold transition-colors" />
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                  {t('tradeWall.profit')}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-display font-bold text-success tabular-nums">
                    +€{trade.profit.toLocaleString('de-DE')}
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-success" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gold/10">
                  <div>
                    <div className="text-[9px] font-mono uppercase text-white/40">{t('tradeWall.asset')}</div>
                    <div className="text-xs font-mono text-white">{trade.asset}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-mono uppercase text-white/40">{t('tradeWall.held')}</div>
                    <div className="text-xs font-mono text-gold">{trade.duration}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 border border-white/10 text-[11px] font-mono uppercase tracking-wider text-white/50">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span>{t('tradeWall.note')}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
