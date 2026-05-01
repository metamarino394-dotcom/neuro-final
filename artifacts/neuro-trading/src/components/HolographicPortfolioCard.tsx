import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Wallet, TrendingUp, Sparkles, ChevronRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export const HolographicPortfolioCard = () => {
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });
  const [balance, setBalance] = useState(127430.85);
  const [pnlToday, setPnlToday] = useState(2.34);

  useEffect(() => {
    const id = setInterval(() => {
      setBalance((b) => +(b + (Math.random() - 0.4) * 80).toFixed(2));
      setPnlToday((p) => +Math.max(-5, Math.min(8, p + (Math.random() - 0.45) * 0.15)).toFixed(2));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const tiltX = (y - 50) / 8;
    const tiltY = -(x - 50) / 8;
    setTilt({ x: tiltX, y: tiltY, glareX: x, glareY: y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
  };

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gold/[0.04] blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Wallet className="w-3.5 h-3.5" />
            <span>{t('holoCard.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('holoCard.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('holoCard.subtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto items-center">
          {/* Holographic card */}
          <div className="flex justify-center perspective-[1000px]">
            <motion.div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              animate={{ rotateX: tilt.x, rotateY: tilt.y }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              className="relative w-full max-w-[420px] aspect-[1.586/1] rounded-2xl overflow-hidden cursor-pointer shadow-2xl shadow-gold/30"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Card base — gold gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#F4C842] via-[#d4a832] to-[#b88828]" />

              {/* Pattern overlay */}
              <div
                className="absolute inset-0 opacity-30 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.1) 8px, rgba(0,0,0,0.1) 9px)',
                }}
              />

              {/* Glare */}
              <div
                className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-60 transition-opacity"
                style={{
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.6), transparent 50%)`,
                }}
              />

              {/* Holographic shimmer */}
              <div
                className="absolute inset-0 pointer-events-none opacity-50"
                style={{
                  background: `linear-gradient(${135 + tilt.glareX}deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)`,
                  mixBlendMode: 'overlay',
                }}
              />

              {/* Content */}
              <div className="relative h-full p-6 flex flex-col justify-between text-black">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest opacity-70">
                      Neuro Trading
                    </div>
                    <div className="text-lg font-display font-bold">ELITE CARD</div>
                  </div>
                  <Sparkles className="w-6 h-6 opacity-80" />
                </div>

                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest opacity-70 mb-1">
                    {t('holoCard.balance')}
                  </div>
                  <div className="text-3xl md:text-4xl font-display font-bold tabular-nums">
                    €{balance.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-widest opacity-60 mb-0.5">
                      Member since
                    </div>
                    <div className="text-sm font-mono font-bold">2024</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-mono uppercase tracking-widest opacity-60 mb-0.5">
                      Holder
                    </div>
                    <div className="text-sm font-mono font-bold">M. KAUFMANN</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Stats panel */}
          <div className="space-y-4">
            <div className="bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                  {t('holoCard.todayPnl')}
                </span>
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    pnlToday >= 0 ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'
                  }`}
                >
                  {pnlToday >= 0 ? '+' : ''}
                  {pnlToday.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <TrendingUp className={`w-5 h-5 ${pnlToday >= 0 ? 'text-success' : 'text-destructive'}`} />
                <span
                  className={`text-3xl font-display font-bold tabular-nums ${
                    pnlToday >= 0 ? 'text-success' : 'text-destructive'
                  }`}
                >
                  {pnlToday >= 0 ? '+' : ''}€{Math.abs(balance * pnlToday * 0.01).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t('holoCard.trades'), value: '247', sub: t('holoCard.thisMonth') },
                { label: t('holoCard.winRate'), value: '94.8%', sub: 'Ø ' + t('holoCard.last30days') },
                { label: t('holoCard.avgReturn'), value: '+2.34%', sub: t('holoCard.perTrade') },
                { label: t('holoCard.maxDrawdown'), value: '-3.2%', sub: t('holoCard.last30days') },
              ].map((s) => (
                <div key={s.label} className="bg-black/60 backdrop-blur-md border border-gold/20 rounded-xl p-4">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">
                    {s.label}
                  </div>
                  <div className="text-xl font-display font-bold text-gold tabular-nums mb-0.5">
                    {s.value}
                  </div>
                  <div className="text-[10px] text-white/40">{s.sub}</div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/register')}
              className="flex items-center justify-between gap-2 p-4 rounded-xl bg-gradient-to-r from-gold/20 to-gold/5 border border-gold/30 hover:border-gold/60 transition-all group w-full text-left"
            >
              <div>
                <div className="text-sm font-bold text-white">{t('holoCard.upgradeTitle')}</div>
                <div className="text-xs text-white/60">{t('holoCard.upgradeSub')}</div>
              </div>
              <ChevronRight className="w-5 h-5 text-gold group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
