import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetWhaleTracker } from '@workspace/api-client-react';
import { Fish, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const Icon = Fish;

export const WhaleTracker = () => {
  const { t } = useI18n();
  const { data } = useGetWhaleTracker({ query: { refetchInterval: 4000 } as any });

  const trades = data?.trades ?? [];

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Icon className="w-5 h-5 text-gold" />
            {t('monitors.whaleTitle')}
          </h3>
          <p className="text-xs text-white/50 mt-1">{t('monitors.whaleSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-gold/10 border border-gold/30">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold" />
          <span className="text-[10px] font-mono text-gold">{t('monitors.live')}</span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="space-y-1.5 max-h-[420px] overflow-y-auto scrollbar-gold pr-1">
          <AnimatePresence initial={false}>
            {trades.map((trade) => {
              const isBuy = trade.type === 'BUY';
              const ageSec = Math.max(1, Math.floor((Date.now() - new Date(trade.timestamp).getTime()) / 1000));
              return (
                <motion.div
                  key={trade.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-gold/30 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isBuy ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'}`}>
                    {isBuy ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-mono font-semibold text-white truncate">{trade.asset}</span>
                      <span className={`text-sm font-bold tabular-nums ${isBuy ? 'text-success' : 'text-destructive'}`}>
                        ${(trade.amountUsd / 1_000_000).toFixed(2)}M
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-white/50">
                      <span className="truncate">{trade.exchange}</span>
                      <span className="font-mono">{ageSec}s</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gold/10 flex items-center justify-between">
        <span className="text-xs text-white/50 font-mono uppercase tracking-wider">{t('monitors.whaleVolume')}</span>
        <span className="text-sm font-bold text-gold tabular-nums">
          ${data ? (data.totalVolumeUsd / 1_000_000).toFixed(1) : '--'}M
        </span>
      </div>
    </div>
  );
};
