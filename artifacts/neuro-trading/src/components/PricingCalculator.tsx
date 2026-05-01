import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Calculator, TrendingUp, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const MONTHLY_RETURN = 0.058; // 5.8% / month average for AI portfolio

export const PricingCalculator = () => {
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const [amount, setAmount] = useState(10000);
  const [months, setMonths] = useState(12);

  const projection = useMemo(() => {
    const data: { m: number; value: number }[] = [];
    let value = amount;
    data.push({ m: 0, value });
    for (let i = 1; i <= months; i++) {
      value = value * (1 + MONTHLY_RETURN);
      data.push({ m: i, value });
    }
    return data;
  }, [amount, months]);

  const final = projection[projection.length - 1].value;
  const profit = final - amount;
  const profitPct = ((final - amount) / amount) * 100;

  // Tiered fee
  const fee = amount < 5000 ? 49 : amount < 50000 ? 199 : 499;
  const totalFees = fee * months;
  const netProfit = profit - totalFees;

  // Mini chart
  const W = 600;
  const H = 140;
  const padX = 10;
  const padY = 10;
  const maxV = final;
  const minV = amount;
  const xStep = (W - 2 * padX) / months;
  const yScale = (v: number) => H - padY - ((v - minV) / (maxV - minV || 1)) * (H - 2 * padY);
  const path = projection
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${padX + i * xStep} ${yScale(p.value)}`)
    .join(' ');
  const areaPath = `${path} L ${padX + months * xStep} ${H - padY} L ${padX} ${H - padY} Z`;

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
            <Calculator className="w-3.5 h-3.5" />
            <span>{t('calc.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('calc.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">{t('calc.subtitle')}</p>
        </motion.div>

        <div className="max-w-4xl mx-auto bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden">
          <div className="p-6 md:p-8 space-y-6">
            {/* Amount slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-mono uppercase tracking-wider text-white/60">
                  {t('calc.investAmount')}
                </label>
                <div className="text-2xl font-display font-bold text-gold tabular-nums">
                  €{amount.toLocaleString('de-DE')}
                </div>
              </div>
              <input
                type="range"
                min={500}
                max={500000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-black/60 rounded-lg appearance-none cursor-pointer accent-gold"
              />
              <div className="flex justify-between mt-1 text-[10px] font-mono uppercase text-white/40">
                <span>€500</span>
                <span>€500.000</span>
              </div>
            </div>

            {/* Months slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-mono uppercase tracking-wider text-white/60">
                  {t('calc.timeframe')}
                </label>
                <div className="text-2xl font-display font-bold text-gold tabular-nums">
                  {months} {t('calc.months')}
                </div>
              </div>
              <input
                type="range"
                min={3}
                max={36}
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-black/60 rounded-lg appearance-none cursor-pointer accent-gold"
              />
              <div className="flex justify-between mt-1 text-[10px] font-mono uppercase text-white/40">
                <span>3 M</span>
                <span>36 M</span>
              </div>
            </div>

            {/* Mini chart */}
            <div className="pt-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }} preserveAspectRatio="none">
                <path d={areaPath} fill="url(#calc-grad)" opacity={0.5} />
                <path d={path} fill="none" stroke="#F4C842" strokeWidth={2.5} />
                <defs>
                  <linearGradient id="calc-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4C842" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#F4C842" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Results */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                  {t('calc.startValue')}
                </div>
                <div className="text-lg font-display font-bold text-white tabular-nums">
                  €{amount.toLocaleString('de-DE')}
                </div>
              </div>
              <div className="bg-gold/10 border border-gold/30 rounded-xl p-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                  {t('calc.endValue')}
                </div>
                <div className="text-lg font-display font-bold text-gold tabular-nums">
                  €{Math.round(final).toLocaleString('de-DE')}
                </div>
              </div>
              <div className="bg-success/10 border border-success/30 rounded-xl p-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                  {t('calc.grossProfit')}
                </div>
                <div className="text-lg font-display font-bold text-success tabular-nums">
                  +€{Math.round(profit).toLocaleString('de-DE')}
                </div>
                <div className="text-[10px] text-success/70 mt-0.5">+{profitPct.toFixed(1)}%</div>
              </div>
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                  {t('calc.netProfit')}
                </div>
                <div className="text-lg font-display font-bold text-white tabular-nums">
                  +€{Math.round(netProfit).toLocaleString('de-DE')}
                </div>
                <div className="text-[10px] text-white/50 mt-0.5">
                  - €{totalFees.toLocaleString('de-DE')} {t('calc.fees')}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap pt-4 border-t border-gold/15">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-white/50">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>{t('calc.basedOn')}: 96.7% {t('calc.winRate')}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-black font-bold rounded-lg hover:bg-gold/90 transition-all text-sm shadow-lg shadow-gold/20"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                {t('calc.startNow')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
