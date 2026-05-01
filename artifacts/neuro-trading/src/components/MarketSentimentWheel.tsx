import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, TrendingUp, TrendingDown } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const SECTORS = [
  { name: 'Crypto', startSentiment: 72 },
  { name: 'Forex', startSentiment: 48 },
  { name: 'Stocks', startSentiment: 65 },
  { name: 'Indices', startSentiment: 58 },
  { name: 'Commodities', startSentiment: 41 },
  { name: 'Tech', startSentiment: 81 },
  { name: 'Energy', startSentiment: 36 },
];

const SIZE = 360;
const CENTER = SIZE / 2;
const OUTER_R = 160;
const INNER_R = 70;

function sentimentToColor(s: number): string {
  if (s > 70) return '#22c55e';
  if (s > 55) return '#84cc16';
  if (s > 40) return '#F4C842';
  if (s > 25) return '#f97316';
  return '#ef4444';
}

function polar(angle: number, radius: number): [number, number] {
  return [CENTER + Math.cos(angle) * radius, CENTER + Math.sin(angle) * radius];
}

function arcPath(startAngle: number, endAngle: number, outerR: number, innerR: number): string {
  const [x1, y1] = polar(startAngle, outerR);
  const [x2, y2] = polar(endAngle, outerR);
  const [x3, y3] = polar(endAngle, innerR);
  const [x4, y4] = polar(startAngle, innerR);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4} Z`;
}

export const MarketSentimentWheel = () => {
  const { t } = useI18n();
  const [sentiments, setSentiments] = useState(SECTORS.map((s) => s.startSentiment));
  const [fearGreed, setFearGreed] = useState(62);

  useEffect(() => {
    const id = setInterval(() => {
      setSentiments((prev) =>
        prev.map((s) => Math.max(5, Math.min(95, +(s + (Math.random() - 0.5) * 4).toFixed(0)))),
      );
      setFearGreed((p) => Math.max(0, Math.min(100, +(p + (Math.random() - 0.5) * 3).toFixed(0))));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const segmentAngle = (Math.PI * 2) / SECTORS.length;
  const fearGreedColor = sentimentToColor(fearGreed);
  const fearGreedRotation = (fearGreed / 100) * 360 - 90;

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
            <Compass className="w-3.5 h-3.5" />
            <span>{t('sentiment.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('sentiment.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('sentiment.subtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto items-center">
          {/* Wheel */}
          <div className="relative bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl p-6 flex items-center justify-center min-h-[420px]">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[400px]">
              {/* Background ring */}
              <circle cx={CENTER} cy={CENTER} r={OUTER_R + 8} fill="none" stroke="#F4C842" strokeOpacity={0.1} strokeWidth={1} />

              {/* Sector segments */}
              {SECTORS.map((sec, i) => {
                const startA = i * segmentAngle - Math.PI / 2;
                const endA = (i + 1) * segmentAngle - Math.PI / 2;
                const sentiment = sentiments[i];
                const color = sentimentToColor(sentiment);
                const adjustedOuterR = INNER_R + (OUTER_R - INNER_R) * (sentiment / 100);
                const labelA = startA + segmentAngle / 2;
                const [lx, ly] = polar(labelA, OUTER_R + 22);

                return (
                  <g key={sec.name}>
                    <path
                      d={arcPath(startA, endA, adjustedOuterR, INNER_R)}
                      fill={color}
                      fillOpacity={0.6}
                      stroke={color}
                      strokeWidth={1}
                    />
                    <path
                      d={arcPath(startA, endA, OUTER_R, INNER_R)}
                      fill="none"
                      stroke="#F4C842"
                      strokeOpacity={0.15}
                      strokeWidth={1}
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-white text-[11px] font-mono uppercase tracking-wider"
                    >
                      {sec.name}
                    </text>
                    <text
                      x={lx}
                      y={ly + 12}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-[10px] font-mono tabular-nums"
                      fill={color}
                    >
                      {sentiment}
                    </text>
                  </g>
                );
              })}

              {/* Center fear/greed */}
              <circle cx={CENTER} cy={CENTER} r={INNER_R - 5} fill="#080808" stroke={fearGreedColor} strokeWidth={2} />
              <text x={CENTER} y={CENTER - 14} textAnchor="middle" className="fill-white/50 text-[9px] font-mono uppercase tracking-wider">
                Fear / Greed
              </text>
              <text x={CENTER} y={CENTER + 8} textAnchor="middle" className="text-3xl font-display font-bold tabular-nums" fill={fearGreedColor}>
                {fearGreed}
              </text>
              <text x={CENTER} y={CENTER + 28} textAnchor="middle" className="fill-white/40 text-[9px] font-mono uppercase">
                {fearGreed > 70 ? 'Extreme Greed' : fearGreed > 55 ? 'Greed' : fearGreed > 40 ? 'Neutral' : fearGreed > 25 ? 'Fear' : 'Extreme Fear'}
              </text>

              {/* Compass needle */}
              <line
                x1={CENTER}
                y1={CENTER}
                x2={CENTER + Math.cos((fearGreedRotation * Math.PI) / 180) * (OUTER_R - 10)}
                y2={CENTER + Math.sin((fearGreedRotation * Math.PI) / 180) * (OUTER_R - 10)}
                stroke={fearGreedColor}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.7}
              />
              <circle cx={CENTER} cy={CENTER} r={4} fill={fearGreedColor} />
            </svg>
          </div>

          {/* Sector list */}
          <div className="space-y-3">
            {SECTORS.map((sec, i) => {
              const sentiment = sentiments[i];
              const color = sentimentToColor(sentiment);
              const trending = sentiment > 50;
              return (
                <div
                  key={sec.name}
                  className="bg-black/40 border border-gold/15 rounded-xl p-4 hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-sm font-bold text-white">{sec.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {trending ? (
                        <TrendingUp className="w-3.5 h-3.5" style={{ color }} />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5" style={{ color }} />
                      )}
                      <span
                        className="text-sm font-mono font-bold tabular-nums inline-block text-right"
                        style={{ color, minWidth: '3ch' }}
                      >
                        {sentiment}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/60 overflow-hidden">
                    <motion.div
                      animate={{ width: `${sentiment}%` }}
                      transition={{ duration: 1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
