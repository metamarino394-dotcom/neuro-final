import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Clock, Flame, AlertTriangle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const TOTAL_SLOTS = 500;
const TAKEN_INITIAL = 453;

export const LimitedTimeOffer = () => {
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const [taken, setTaken] = useState(TAKEN_INITIAL);
  const [time, setTime] = useState({ h: 23, m: 14, s: 7 });

  useEffect(() => {
    const id = setInterval(() => {
      setTime((prev) => {
        let { h, m, s } = prev;
        s -= 1;
        if (s < 0) {
          s = 59;
          m -= 1;
          if (m < 0) {
            m = 59;
            h -= 1;
            if (h < 0) {
              h = 23;
              m = 14;
              s = 7;
            }
          }
        }
        return { h, m, s };
      });
      if (Math.random() > 0.97 && taken < TOTAL_SLOTS - 5) {
        setTaken((t) => t + 1);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [taken]);

  const remaining = TOTAL_SLOTS - taken;
  const percentTaken = (taken / TOTAL_SLOTS) * 100;
  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <section className="relative py-10 px-4 md:px-6 overflow-hidden">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative bg-gradient-to-br from-gold/15 via-black/80 to-destructive/10 border-2 border-gold/40 rounded-2xl p-6 md:p-8 overflow-hidden"
        >
          {/* Animated glow */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gold/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-destructive/10 blur-3xl" />

          <div className="relative grid md:grid-cols-2 gap-6 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/20 border border-destructive/40 text-[10px] text-destructive font-mono uppercase tracking-wider mb-3">
                <Flame className="w-3 h-3 animate-pulse" />
                <span>{t('lto.badge')}</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">
                {t('lto.title')}
              </h3>
              <p className="text-white/70 text-sm md:text-base mb-4">{t('lto.subtitle')}</p>

              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-gold mb-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t('lto.onlyLeft')}: <span className="text-white font-bold">{remaining}</span> / {TOTAL_SLOTS}</span>
              </div>
              <div className="h-2 rounded-full bg-black/60 border border-gold/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentTaken}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-gold via-gold to-destructive"
                />
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-gold mb-3">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                <span>{t('lto.endsIn')}</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                {([['h', time.h], ['m', time.m], ['s', time.s]] as const).map(([k, v], i) => (
                  <React.Fragment key={k}>
                    <div className="bg-black/80 border border-gold/40 rounded-lg px-3 py-2 min-w-[60px] text-center">
                      <div className="text-3xl md:text-4xl font-display font-bold text-gold tabular-nums">
                        {pad(v)}
                      </div>
                      <div className="text-[9px] font-mono uppercase tracking-wider text-white/40 mt-0.5">
                        {t(`lto.${k}`)}
                      </div>
                    </div>
                    {i < 2 && <span className="text-gold/60 text-2xl">:</span>}
                  </React.Fragment>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-black font-bold rounded-xl hover:bg-gold/90 transition-all shadow-lg shadow-gold/30 hover:shadow-gold/50 hover:scale-105"
              >
                {t('lto.cta')}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
