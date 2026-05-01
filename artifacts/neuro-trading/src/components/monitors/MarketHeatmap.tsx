import React from 'react';
import { motion } from 'framer-motion';
import { useGetMarketHeatmap } from '@workspace/api-client-react';
import { Flame } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export const MarketHeatmap = () => {
  const { t } = useI18n();
  const { data } = useGetMarketHeatmap({ query: { refetchInterval: 6000 } as any });

  const assets = data?.assets ?? [];
  const sectors = Array.from(new Set(assets.map((a) => a.sector)));

  const colorFor = (changePercent: number) => {
    const abs = Math.min(8, Math.abs(changePercent));
    const intensity = abs / 8;
    if (changePercent > 0) {
      return {
        background: `hsl(145, 70%, ${50 - intensity * 30}%)`,
        opacity: 0.55 + intensity * 0.45,
      };
    }
    return {
      background: `hsl(0, 75%, ${50 - intensity * 25}%)`,
      opacity: 0.55 + intensity * 0.45,
    };
  };

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-gold" />
            {t('monitors.heatmapTitle')}
          </h3>
          <p className="text-xs text-white/50 mt-1">{t('monitors.heatmapSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-gold/10 border border-gold/30">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold" />
          <span className="text-[10px] font-mono text-gold">LIVE</span>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-gold pr-1 max-h-[420px]">
        {sectors.map((sector) => {
          const sectorAssets = assets.filter((a) => a.sector === sector);
          return (
            <div key={sector}>
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold/70 mb-1.5">{sector}</div>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-1.5">
                {sectorAssets.map((a) => {
                  const c = colorFor(a.changePercent);
                  return (
                    <motion.div
                      key={a.symbol}
                      whileHover={{ scale: 1.05, zIndex: 5 }}
                      style={{ background: c.background, opacity: c.opacity }}
                      className="rounded-md p-2 text-center cursor-default border border-white/5"
                    >
                      <div className="text-[11px] font-mono font-semibold text-white truncate">{a.symbol}</div>
                      <div className="text-[10px] font-bold text-white tabular-nums">
                        {a.changePercent > 0 ? '+' : ''}{a.changePercent.toFixed(2)}%
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
