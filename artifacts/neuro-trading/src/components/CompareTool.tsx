import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Crown, Trophy } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const COMPETITORS = ['Neuro Trading', 'Trade Republic', 'Scalable Capital', 'eToro'];

const FEATURES: { label: string; values: (boolean | string)[] }[] = [
  { label: 'AI-gesteuerter Auto-Handel', values: [true, false, false, 'Limited'] },
  { label: '47 KI-Modelle (Ensemble)', values: [true, false, false, false] },
  { label: 'BaFin-reguliert', values: [true, true, true, false] },
  { label: 'Live-Performance Globe', values: [true, false, false, false] },
  { label: '24/7 Trading (alle Märkte)', values: [true, false, false, true] },
  { label: 'Direct Market Access', values: [true, false, false, false] },
  { label: 'Backtest mit 5 Jahren Daten', values: [true, false, false, true] },
  { label: 'Live-KYC in <5 Minuten', values: [true, true, false, true] },
  { label: 'Steuerreporting automatisch', values: [true, true, true, false] },
  { label: 'Whale Tracker (Big Money)', values: [true, false, false, false] },
  { label: 'Order-Flow-Heatmap', values: [true, false, false, false] },
  { label: 'AI Decision Log (Echtzeit)', values: [true, false, false, false] },
];

export const CompareTool = () => {
  const { t } = useI18n();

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
            <span>{t('compare.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('compare.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('compare.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gold/15 bg-gradient-to-r from-gold/10 to-transparent">
                  <th className="text-left px-4 py-4 text-[11px] font-mono uppercase tracking-wider text-white/50 font-normal min-w-[200px]">
                    {t('compare.feature')}
                  </th>
                  {COMPETITORS.map((c, i) => (
                    <th
                      key={c}
                      className={`px-4 py-4 text-center min-w-[110px] ${
                        i === 0 ? 'bg-gold/15' : ''
                      }`}
                    >
                      {i === 0 ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <Crown className="w-4 h-4 text-gold" />
                          <span className="text-gold font-display font-bold text-base">{c}</span>
                        </div>
                      ) : (
                        <span className="text-white/60 font-mono text-xs">{c}</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((row, ri) => (
                  <motion.tr
                    key={row.label}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: ri * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 text-white/80">{row.label}</td>
                    {row.values.map((v, vi) => (
                      <td
                        key={vi}
                        className={`px-4 py-3 text-center ${vi === 0 ? 'bg-gold/[0.05]' : ''}`}
                      >
                        {v === true ? (
                          <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-success/15 border border-success/40">
                            <Check className="w-3.5 h-3.5 text-success" />
                          </div>
                        ) : v === false ? (
                          <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-destructive/10 border border-destructive/30">
                            <X className="w-3.5 h-3.5 text-destructive" />
                          </div>
                        ) : (
                          <span className="text-[10px] font-mono uppercase text-gold/70">{v}</span>
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))}
                <tr className="bg-gradient-to-r from-gold/15 via-gold/5 to-transparent">
                  <td className="px-4 py-4 text-white font-bold">{t('compare.totalScore')}</td>
                  {COMPETITORS.map((c, i) => {
                    const score = FEATURES.reduce((sum, r) => {
                      const v = r.values[i];
                      return sum + (v === true ? 1 : typeof v === 'string' ? 0.5 : 0);
                    }, 0);
                    return (
                      <td key={c} className={`px-4 py-4 text-center ${i === 0 ? 'bg-gold/15' : ''}`}>
                        <span
                          className={`text-xl font-display font-bold tabular-nums ${
                            i === 0 ? 'text-gold' : 'text-white/50'
                          }`}
                        >
                          {score.toFixed(1)}/{FEATURES.length}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
