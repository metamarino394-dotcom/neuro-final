import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Layers } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const ROWS = 16;
const COLS = 32;

function generateHeatmap(): number[][] {
  const data: number[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: number[] = [];
    for (let c = 0; c < COLS; c++) {
      const distFromMid = Math.abs(r - ROWS / 2) / (ROWS / 2);
      const noise = Math.random();
      const intensity = (1 - distFromMid * 0.7) * (0.3 + noise * 0.7);
      row.push(intensity);
    }
    data.push(row);
  }
  return data;
}

function intensityToColor(v: number, isBuy: boolean): string {
  const alpha = Math.min(1, v);
  if (isBuy) {
    return `rgba(34, 197, 94, ${alpha * 0.85})`;
  }
  return `rgba(239, 68, 68, ${alpha * 0.85})`;
}

export const OrderFlowHeatmap = () => {
  const { t } = useI18n();
  const [heatmap, setHeatmap] = useState(() => generateHeatmap());
  const [price, setPrice] = useState(67420.5);
  const [imbalance, setImbalance] = useState(58);

  useEffect(() => {
    const id = setInterval(() => {
      setHeatmap(generateHeatmap());
      setPrice((p) => +(p + (Math.random() - 0.5) * 35).toFixed(2));
      setImbalance((i) => Math.max(20, Math.min(85, +(i + (Math.random() - 0.5) * 4).toFixed(0))));
    }, 1100);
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
            <Layers className="w-3.5 h-3.5" />
            <span>{t('orderFlow.badge')}</span>
            <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('orderFlow.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('orderFlow.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gold/15 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 text-gold" />
              <div>
                <div className="text-sm font-bold text-white">BTC/USDT</div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                  {t('orderFlow.depth')}: 20 {t('orderFlow.levels')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px] font-mono uppercase tracking-wider">
              <div>
                <span className="text-white/50">{t('orderFlow.price')}: </span>
                <span className="text-gold font-bold tabular-nums">${price.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
              </div>
              <div>
                <span className="text-white/50">{t('orderFlow.imbalance')}: </span>
                <span className={imbalance > 50 ? 'text-success font-bold' : 'text-destructive font-bold'}>
                  {imbalance > 50 ? `+${imbalance - 50}%` : `${imbalance - 50}%`}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-6 relative">
            <div className="flex flex-col gap-[2px] relative">
              {heatmap.map((row, r) => {
                const isBuy = r >= ROWS / 2;
                return (
                  <div key={r} className="flex gap-[2px] items-center">
                    <div className="w-16 text-right pr-2 text-[10px] font-mono tabular-nums text-white/50 shrink-0">
                      ${(price + (ROWS / 2 - r) * 25).toFixed(0)}
                    </div>
                    <div className="flex gap-[2px] flex-1">
                      {row.map((v, c) => (
                        <div
                          key={c}
                          className="flex-1 h-[18px] rounded-sm transition-colors"
                          style={{ backgroundColor: intensityToColor(v, isBuy) }}
                        />
                      ))}
                    </div>
                    <div className="w-12 pl-2 text-[10px] font-mono tabular-nums text-white/50 shrink-0 text-right">
                      {(row.reduce((a, b) => a + b, 0) * 12).toFixed(1)}
                    </div>
                  </div>
                );
              })}

              {/* Mid price line */}
              <div className="absolute left-16 right-12 top-1/2 -translate-y-1/2 h-px bg-gold pointer-events-none" />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-gold text-black text-[10px] font-mono font-bold uppercase rounded">
                MID
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 text-[10px] font-mono uppercase tracking-wider text-white/50">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-success/80" />
                <span>{t('orderFlow.bids')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-destructive/80" />
                <span>{t('orderFlow.asks')}</span>
              </div>
              <div className="ml-auto text-white/40">{t('orderFlow.update')}: 1.1s</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
