import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Radar, Shield, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const METRICS = [
  { key: 'volatility', label: 'Volatility', start: 32 },
  { key: 'drawdown', label: 'Drawdown', start: 18 },
  { key: 'sharpe', label: 'Sharpe', start: 84 },
  { key: 'sortino', label: 'Sortino', start: 78 },
  { key: 'beta', label: 'Beta', start: 42 },
  { key: 'alpha', label: 'Alpha', start: 88 },
];

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = 130;

function polar(angle: number, r: number): [number, number] {
  return [CENTER + Math.cos(angle - Math.PI / 2) * r, CENTER + Math.sin(angle - Math.PI / 2) * r];
}

export const RiskRadar = () => {
  const { t } = useI18n();
  const [values, setValues] = useState(METRICS.map((m) => m.start));

  useEffect(() => {
    const id = setInterval(() => {
      setValues((prev) =>
        prev.map((v) => Math.max(10, Math.min(95, +(v + (Math.random() - 0.5) * 6).toFixed(0)))),
      );
    }, 1800);
    return () => clearInterval(id);
  }, []);

  const angleStep = (Math.PI * 2) / METRICS.length;
  const gridLevels = [0.25, 0.5, 0.75, 1];
  const dataPoints = values.map((v, i) => polar(i * angleStep, (v / 100) * RADIUS));
  const dataPath =
    dataPoints.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ') + ' Z';

  const overallScore = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const status =
    overallScore > 75 ? 'EXCELLENT' : overallScore > 60 ? 'STRONG' : overallScore > 45 ? 'MODERATE' : 'CAUTION';
  const statusColor =
    overallScore > 75 ? '#22c55e' : overallScore > 60 ? '#84cc16' : overallScore > 45 ? '#F4C842' : '#ef4444';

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
            <Radar className="w-3.5 h-3.5" />
            <span>{t('riskRadar.badge')}</span>
            <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('riskRadar.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('riskRadar.subtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6 max-w-6xl mx-auto items-stretch">
          {/* Radar */}
          <div className="lg:col-span-3 bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl p-6 flex items-center justify-center relative">
            <div className="absolute top-4 left-4 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider">
              <span className="relative inline-flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-success animate-ping" />
                <span className="relative inline-block w-2 h-2 rounded-full bg-success" />
              </span>
              <span className="text-success font-bold">SCAN ACTIVE</span>
            </div>

            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[420px]">
              {/* Grid rings */}
              {gridLevels.map((lvl) => (
                <polygon
                  key={lvl}
                  points={METRICS.map((_, i) => polar(i * angleStep, RADIUS * lvl).join(',')).join(' ')}
                  fill="none"
                  stroke="#F4C842"
                  strokeOpacity={0.1}
                  strokeWidth={1}
                />
              ))}

              {/* Spokes */}
              {METRICS.map((_, i) => {
                const [x, y] = polar(i * angleStep, RADIUS);
                return (
                  <line
                    key={i}
                    x1={CENTER}
                    y1={CENTER}
                    x2={x}
                    y2={y}
                    stroke="#F4C842"
                    strokeOpacity={0.1}
                    strokeWidth={1}
                  />
                );
              })}

              {/* Data polygon */}
              <path
                d={dataPath}
                fill={statusColor}
                fillOpacity={0.2}
                stroke={statusColor}
                strokeWidth={2}
                style={{ transition: 'd 0.8s ease' }}
              />

              {/* Data points */}
              {dataPoints.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r={4} fill={statusColor} stroke="#080808" strokeWidth={2} />
              ))}

              {/* Labels */}
              {METRICS.map((m, i) => {
                const [lx, ly] = polar(i * angleStep, RADIUS + 28);
                return (
                  <g key={m.key}>
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-white/80 text-[11px] font-mono uppercase tracking-wider font-bold"
                    >
                      {m.label}
                    </text>
                    <text
                      x={lx}
                      y={ly + 12}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-gold text-[10px] font-mono tabular-nums"
                    >
                      {values[i]}
                    </text>
                  </g>
                );
              })}

              {/* Sweep line (rotating) */}
              <motion.line
                x1={CENTER}
                y1={CENTER}
                x2={CENTER}
                y2={CENTER - RADIUS}
                stroke="url(#sweep-grad)"
                strokeWidth={2}
                animate={{ rotate: 360 }}
                transition={{ duration: 6, ease: 'linear', repeat: Infinity }}
                style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
              />
              <defs>
                <linearGradient id="sweep-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F4C842" stopOpacity="0" />
                  <stop offset="100%" stopColor="#F4C842" stopOpacity="0.7" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Risk panel */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div
              className="bg-black/60 backdrop-blur-md border-2 rounded-2xl p-6 text-center"
              style={{ borderColor: `${statusColor}50` }}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="w-4 h-4" style={{ color: statusColor }} />
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                  {t('riskRadar.score')}
                </span>
              </div>
              <div
                className="text-6xl font-display font-bold tabular-nums mb-1"
                style={{ color: statusColor }}
              >
                {overallScore}
              </div>
              <div
                className="text-xs font-mono uppercase tracking-[0.2em] font-bold"
                style={{ color: statusColor }}
              >
                {status}
              </div>
            </div>

            <div className="bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl p-5 flex-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/60 mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                <span>{t('riskRadar.checks')}</span>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'BaFin Compliance', ok: true },
                  { label: 'MiFID II', ok: true },
                  { label: 'Liquidity Buffer', ok: true },
                  { label: 'Stop-Loss Active', ok: true },
                  { label: 'Diversification', ok: overallScore > 50 },
                ].map((c) => (
                  <div key={c.label} className="flex items-center justify-between text-xs">
                    <span className="text-white/70">{c.label}</span>
                    {c.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-gold" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
