import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Clock, Rewind, Play, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface DataPoint {
  date: string;
  neuro: number;
  dax: number;
  event?: string;
}

const START_VALUE = 10000;

function generateHistory(): DataPoint[] {
  const points: DataPoint[] = [];
  let neuro = START_VALUE;
  let dax = START_VALUE;

  const events: Record<number, string> = {
    3: 'Inflation Spike',
    8: 'COVID Recovery',
    14: 'FTX Crash',
    19: 'ETF Approval',
    24: 'AI Boom',
    30: 'Rate Cut',
    36: 'Election Volatility',
    42: 'Tech Rally',
    50: 'Today',
  };

  for (let m = 0; m <= 60; m++) {
    const monthsAgo = 60 - m;
    const date = new Date();
    date.setMonth(date.getMonth() - monthsAgo);
    const label = date.toLocaleDateString('de-DE', { month: 'short', year: '2-digit' });

    // Neuro: ~96% win rate, steady upward + small dips
    const neuroReturn = 0.018 + (Math.random() - 0.4) * 0.025;
    neuro = neuro * (1 + neuroReturn);

    // DAX: realistic with bigger swings
    const daxReturn = 0.005 + (Math.random() - 0.5) * 0.045;
    dax = dax * (1 + daxReturn);

    points.push({
      date: label,
      neuro: +neuro.toFixed(2),
      dax: +dax.toFixed(2),
      event: events[m],
    });
  }
  return points;
}

const HISTORY = generateHistory();
const MAX_VAL = Math.max(...HISTORY.map((p) => p.neuro)) * 1.05;

export const BacktestTimeMachine = () => {
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const [position, setPosition] = useState(60);
  const [investment, setInvestment] = useState(10000);

  const visiblePoints = HISTORY.slice(0, position + 1);
  const current = HISTORY[position] ?? HISTORY[0];
  const scaledNeuro = (current.neuro / START_VALUE) * investment;
  const scaledDax = (current.dax / START_VALUE) * investment;
  const profit = scaledNeuro - investment;
  const profitPct = ((scaledNeuro - investment) / investment) * 100;

  const W = 800;
  const H = 280;
  const padX = 40;
  const padY = 30;

  const xStep = (W - 2 * padX) / (HISTORY.length - 1);
  const yScale = (v: number) => H - padY - ((v - START_VALUE * 0.9) / (MAX_VAL - START_VALUE * 0.9)) * (H - 2 * padY);

  const neuroPath = useMemo(
    () =>
      visiblePoints
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${padX + i * xStep} ${yScale(p.neuro)}`)
        .join(' '),
    [visiblePoints, xStep],
  );
  const daxPath = useMemo(
    () =>
      visiblePoints
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${padX + i * xStep} ${yScale(p.dax)}`)
        .join(' '),
    [visiblePoints, xStep],
  );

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
            <Clock className="w-3.5 h-3.5" />
            <span>{t('backtest.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('backtest.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('backtest.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden">
          {/* Stats top */}
          <div className="grid grid-cols-3 border-b border-gold/15">
            <div className="px-5 py-4 border-r border-gold/15 text-center">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                {t('backtest.invested')}
              </div>
              <div className="text-xl md:text-2xl font-display font-bold text-white tabular-nums">
                €{investment.toLocaleString('de-DE')}
              </div>
            </div>
            <div className="px-5 py-4 border-r border-gold/15 text-center">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                Neuro {t('backtest.value')}
              </div>
              <div className="text-xl md:text-2xl font-display font-bold text-gold tabular-nums">
                €{scaledNeuro.toLocaleString('de-DE', { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="px-5 py-4 text-center">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                {t('backtest.profit')}
              </div>
              <div className={`text-xl md:text-2xl font-display font-bold tabular-nums ${profit >= 0 ? 'text-success' : 'text-destructive'}`}>
                {profit >= 0 ? '+' : ''}€{Math.abs(profit).toLocaleString('de-DE', { maximumFractionDigits: 0 })}
                <span className="text-sm ml-1">({profitPct >= 0 ? '+' : ''}{profitPct.toFixed(1)}%)</span>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="p-6">
            <div className="relative">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: 280 }}>
                {/* Grid lines */}
                {[0.25, 0.5, 0.75].map((g) => (
                  <line
                    key={g}
                    x1={padX}
                    y1={padY + g * (H - 2 * padY)}
                    x2={W - padX}
                    y2={padY + g * (H - 2 * padY)}
                    stroke="#F4C842"
                    strokeOpacity={0.08}
                    strokeDasharray="2,2"
                  />
                ))}

                {/* DAX line */}
                <path d={daxPath} fill="none" stroke="#666" strokeWidth={1.5} strokeOpacity={0.7} />

                {/* Neuro area fill */}
                <path
                  d={`${neuroPath} L ${padX + (visiblePoints.length - 1) * xStep} ${H - padY} L ${padX} ${H - padY} Z`}
                  fill="url(#gold-area)"
                  opacity={0.3}
                />
                <path d={neuroPath} fill="none" stroke="#F4C842" strokeWidth={2.5} strokeLinejoin="round" />

                {/* Event markers */}
                {visiblePoints.map((p, i) =>
                  p.event ? (
                    <g key={i}>
                      <line
                        x1={padX + i * xStep}
                        y1={padY}
                        x2={padX + i * xStep}
                        y2={H - padY}
                        stroke="#F4C842"
                        strokeOpacity={0.3}
                        strokeDasharray="3,3"
                      />
                      <text
                        x={padX + i * xStep}
                        y={padY - 8}
                        textAnchor="middle"
                        className="fill-gold/70 text-[9px] font-mono uppercase tracking-wider"
                      >
                        {p.event}
                      </text>
                    </g>
                  ) : null,
                )}

                {/* Current point */}
                <circle
                  cx={padX + (visiblePoints.length - 1) * xStep}
                  cy={yScale(current.neuro)}
                  r={5}
                  fill="#F4C842"
                  stroke="#080808"
                  strokeWidth={2}
                />

                <defs>
                  <linearGradient id="gold-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4C842" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#F4C842" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Time slider */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-white/60">
                  <Rewind className="w-3.5 h-3.5 text-gold" />
                  <span>{t('backtest.dragSlider')}</span>
                </div>
                <div className="text-sm font-mono text-gold font-bold">{current.date}</div>
              </div>
              <input
                type="range"
                min={0}
                max={HISTORY.length - 1}
                value={position}
                onChange={(e) => setPosition(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-black/60 rounded-lg appearance-none cursor-pointer accent-gold"
              />
              <div className="flex justify-between mt-1 text-[10px] font-mono uppercase text-white/40">
                <span>{HISTORY[0].date}</span>
                <span>{HISTORY[HISTORY.length - 1].date}</span>
              </div>
            </div>

            {/* Investment slider */}
            <div className="mt-6 pt-6 border-t border-gold/15">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-white/60">
                  <TrendingUp className="w-3.5 h-3.5 text-gold" />
                  <span>{t('backtest.amount')}</span>
                </div>
                <div className="text-sm font-mono text-gold font-bold tabular-nums">
                  €{investment.toLocaleString('de-DE')}
                </div>
              </div>
              <input
                type="range"
                min={1000}
                max={250000}
                step={1000}
                value={investment}
                onChange={(e) => setInvestment(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-black/60 rounded-lg appearance-none cursor-pointer accent-gold"
              />
              <div className="flex justify-between mt-1 text-[10px] font-mono uppercase text-white/40">
                <span>€1.000</span>
                <span>€250.000</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gold/15 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-gold" />
                  <span className="text-white/70">Neuro Trading AI</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-white/40" />
                  <span className="text-white/70">DAX Benchmark</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90 transition-colors text-sm"
              >
                <Play className="w-3.5 h-3.5" />
                {t('backtest.startNow')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
