import React from 'react';
import { motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { WhaleTracker } from './monitors/WhaleTracker';
import { MarketHeatmap } from './monitors/MarketHeatmap';
import { OrderBook } from './monitors/OrderBook';
import { AIPulse } from './monitors/AIPulse';
import { Leaderboard } from './monitors/Leaderboard';

export const LiveMonitors = () => {
  const { t } = useI18n();

  return (
    <section id="monitors" className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 grid-pattern-gold opacity-20 pointer-events-none" />
      <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-gold/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 -right-32 w-96 h-96 rounded-full bg-gold/5 blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Eye className="w-3.5 h-3.5" />
            <span>{t('monitors.realtimeBadge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-4 tracking-tight">
            {t('monitors.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">{t('monitors.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-7xl mx-auto">
          <div className="lg:col-span-1"><WhaleTracker /></div>
          <div className="lg:col-span-2"><MarketHeatmap /></div>
          <div className="lg:col-span-2"><OrderBook /></div>
          <div className="lg:col-span-1"><AIPulse /></div>
          <div className="lg:col-span-3"><Leaderboard /></div>
        </div>
      </div>
    </section>
  );
};
